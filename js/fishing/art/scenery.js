// sky, far shore and the ice shelf
import { HOLE, ICE_BACK, ICE_EDGE, ICE_Y, SHAFT_L, SHAFT_R, TAU, W, ellipse, seeded, setInk } from "./canvas.js";

/* ---- sky + far shore ---- */
export function drawSky(g) {
  const gr = g.createLinearGradient(0, 0, 0, ICE_EDGE);
  gr.addColorStop(0, "#c6d8e6");
  gr.addColorStop(0.65, "#dfe9f1");
  gr.addColorStop(1, "#edf3f7");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, ICE_EDGE);

  // sun
  const sg = g.createRadialGradient(352, 34, 4, 352, 34, 60);
  sg.addColorStop(0, "rgba(255,246,214,0.95)");
  sg.addColorStop(0.3, "rgba(255,240,200,0.45)");
  sg.addColorStop(1, "rgba(255,240,200,0)");
  g.fillStyle = sg;
  g.fillRect(280, 0, 150, 100);
  ellipse(g, 352, 34, 14, 14);
  g.fillStyle = "#fff6d6";
  g.fill();

  // clouds
  cloud(g, 250, 22, 1);
  cloud(g, 455, 44, 0.75);
  cloud(g, 760, 18, 0.9);

  // far hills
  g.fillStyle = "#cfdde8";
  g.beginPath();
  g.moveTo(0, 96);
  g.bezierCurveTo(90, 70, 170, 74, 250, 88);
  g.bezierCurveTo(330, 100, 400, 72, 500, 76);
  g.bezierCurveTo(600, 80, 680, 66, 800, 84);
  g.lineTo(800, 112);
  g.lineTo(0, 112);
  g.fill();

  // pine line
  for (let i = 0; i < 44; i++) {
    const x = i * 18.6 + seeded(i) * 10;
    const h = 12 + seeded(i + 40) * 16;
    pine(g, x, 103, h, i % 3 === 0 ? "#a9bfcf" : "#b8cbd8");
  }

  // near snowbank
  g.fillStyle = "#e9f0f5";
  g.beginPath();
  g.moveTo(0, 104);
  g.bezierCurveTo(120, 94, 220, 100, 330, 99);
  g.bezierCurveTo(440, 98, 560, 93, 660, 99);
  g.bezierCurveTo(720, 102, 770, 97, 800, 98);
  g.lineTo(800, 112);
  g.lineTo(0, 112);
  g.fill();
}

function cloud(g, x, y, s) {
  g.fillStyle = "rgba(255,255,255,0.8)";
  g.beginPath();
  g.ellipse(x, y, 30 * s, 9 * s, 0, 0, TAU);
  g.ellipse(x - 14 * s, y - 5 * s, 14 * s, 9 * s, 0, 0, TAU);
  g.ellipse(x + 10 * s, y - 8 * s, 16 * s, 11 * s, 0, 0, TAU);
  g.fill();
}

function pine(g, x, base, h, c) {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, base - h);
  g.lineTo(x + h * 0.26, base - h * 0.45);
  g.lineTo(x + h * 0.16, base - h * 0.45);
  g.lineTo(x + h * 0.36, base);
  g.lineTo(x - h * 0.36, base);
  g.lineTo(x - h * 0.16, base - h * 0.45);
  g.lineTo(x - h * 0.26, base - h * 0.45);
  g.closePath();
  g.fill();
}

/* ---- ice shelf ---- */
export function iceTop(g) {
  const gr = g.createLinearGradient(0, ICE_BACK, 0, ICE_EDGE);
  gr.addColorStop(0, "#dfe9f1");
  gr.addColorStop(0.5, "#f4f8fb");
  gr.addColorStop(1, "#fbfdfe");
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, ICE_EDGE);
  g.lineTo(0, 108);
  g.bezierCurveTo(60, 102, 120, 107, 200, 105);
  g.bezierCurveTo(300, 103, 380, 108, 470, 106);
  g.bezierCurveTo(560, 104, 680, 108, 800, 105);
  g.lineTo(800, ICE_EDGE);
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(20,32,43,0.35)";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(0, 108);
  g.bezierCurveTo(60, 102, 120, 107, 200, 105);
  g.bezierCurveTo(300, 103, 380, 108, 470, 106);
  g.bezierCurveTo(560, 104, 680, 108, 800, 105);
  g.stroke();

  // snow tufts + shadows
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 92 + seeded(i + 9) * 30;
    if (Math.abs(x - HOLE.x) < 60) continue;
    ellipse(g, x, 111 + seeded(i) * 3, 14 + seeded(i + 2) * 10, 2.2);
    g.fillStyle = "rgba(185,207,221,0.55)";
    g.fill();
  }
  // front edge highlight
  g.fillStyle = "#ffffff";
  g.fillRect(0, ICE_EDGE - 2.5, W, 2.5);
}

function iceFacePath(g, x0, x1) {
  const step = 16;
  g.beginPath();
  g.moveTo(x0, ICE_EDGE);
  g.lineTo(x1, ICE_EDGE);
  g.lineTo(x1, ICE_Y);
  for (let x = x1; x > x0; x -= step) {
    g.lineTo(Math.max(x0, x - step * 0.5), ICE_Y + 1.5 + seeded(x * 0.37) * 2.5);
    g.lineTo(Math.max(x0, x - step), ICE_Y);
  }
  g.lineTo(x0, ICE_Y);
  g.closePath();
}

export function iceFace(g, x0, x1) {
  const gr = g.createLinearGradient(0, ICE_EDGE, 0, ICE_Y + 4);
  gr.addColorStop(0, "#e6f0f6");
  gr.addColorStop(0.55, "#cfe1ec");
  gr.addColorStop(1, "#b9cfdd");
  iceFacePath(g, x0, x1);
  g.fillStyle = gr;
  g.fill();

  g.save();
  iceFacePath(g, x0, x1);
  g.clip();
  // strata
  g.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const y = 128 + i * 6;
    g.strokeStyle = i % 2 ? "rgba(255,255,255,0.7)" : "rgba(143,176,197,0.45)";
    g.beginPath();
    g.moveTo(x0, y);
    for (let x = x0; x <= x1 + 40; x += 40) g.quadraticCurveTo(x + 20, y + (seeded(x + i) - 0.5) * 3, x + 40, y);
    g.stroke();
  }
  // gloss streaks
  g.fillStyle = "rgba(255,255,255,0.45)";
  for (let x = x0 + 20; x < x1; x += 120) {
    g.beginPath();
    g.moveTo(x, ICE_EDGE);
    g.lineTo(x + 10, ICE_EDGE);
    g.lineTo(x - 8, ICE_Y);
    g.lineTo(x - 18, ICE_Y);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(x + 16, ICE_EDGE);
    g.lineTo(x + 19, ICE_EDGE);
    g.lineTo(x + 1, ICE_Y);
    g.lineTo(x - 2, ICE_Y);
    g.closePath();
    g.fill();
  }
  // trapped bubbles
  g.strokeStyle = "rgba(255,255,255,0.85)";
  g.lineWidth = 1;
  for (let i = 0; i < 30; i++) {
    const x = x0 + seeded(i * 3.1 + x0) * (x1 - x0);
    const y = 127 + seeded(i * 7.3 + x0) * 19;
    ellipse(g, x, y, 1 + seeded(i) * 1.4, 1 + seeded(i) * 1.4);
    g.stroke();
  }
  g.restore();

  iceFacePath(g, x0, x1);
  setInk(g);
  g.stroke();
}

export function icicles(g, x0, x1) {
  for (let x = x0 + 14; x < x1 - 8; x += 26 + seeded(x) * 30) {
    const h = 4 + seeded(x + 3) * 7;
    g.beginPath();
    g.moveTo(x - 3.5, ICE_Y);
    g.lineTo(x, ICE_Y + h);
    g.lineTo(x + 3.5, ICE_Y);
    g.closePath();
    g.fillStyle = "#c6dbe8";
    g.fill();
    setInk(g, 1.6);
    g.stroke();
  }
}

function shaftPath(g) {
  g.beginPath();
  g.moveTo(SHAFT_L, ICE_Y);
  g.lineTo(SHAFT_L, 114);
  g.ellipse(HOLE.x, 114, HOLE.rx, 7, 0, Math.PI, TAU);
  g.lineTo(SHAFT_R, ICE_Y);
  g.closePath();
}

export function shaft(g) {
  const gr = g.createLinearGradient(SHAFT_L, 0, SHAFT_R, 0);
  gr.addColorStop(0, "#3f6f92");
  gr.addColorStop(0.4, "#6f9dbd");
  gr.addColorStop(0.65, "#6593b4");
  gr.addColorStop(1, "#3a6789");
  g.fillStyle = gr;
  shaftPath(g);
  g.fill();
  g.save();
  shaftPath(g);
  g.clip();
  // shadow under the rim
  const dg = g.createLinearGradient(0, 107, 0, 132);
  dg.addColorStop(0, "rgba(20,45,70,0.55)");
  dg.addColorStop(1, "rgba(20,45,70,0)");
  g.fillStyle = dg;
  g.fillRect(SHAFT_L, 107, HOLE.rx * 2, 25);
  // light from below
  const lg = g.createLinearGradient(0, 130, 0, ICE_Y);
  lg.addColorStop(0, "rgba(150,210,240,0)");
  lg.addColorStop(1, "rgba(150,210,240,0.5)");
  g.fillStyle = lg;
  g.fillRect(SHAFT_L, 130, HOLE.rx * 2, ICE_Y - 130);
  // wall streaks
  g.strokeStyle = "rgba(190,225,245,0.35)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(SHAFT_L + 12, 118);
  g.lineTo(SHAFT_L + 10, ICE_Y);
  g.moveTo(SHAFT_R - 16, 119);
  g.lineTo(SHAFT_R - 15, ICE_Y);
  g.stroke();
  g.restore();
  // snow lip on the far rim
  g.beginPath();
  g.ellipse(HOLE.x, 114, HOLE.rx, 7, 0, Math.PI, TAU);
  g.strokeStyle = "#ffffff";
  g.lineWidth = 3;
  g.stroke();
  g.beginPath();
  g.ellipse(HOLE.x, 114, HOLE.rx + 1.5, 8.5, 0, Math.PI, TAU);
  setInk(g, 2);
  g.stroke();
  // shaft walls
  setInk(g);
  g.beginPath();
  g.moveTo(SHAFT_L, ICE_EDGE - 1);
  g.lineTo(SHAFT_L, ICE_Y);
  g.moveTo(SHAFT_R, ICE_EDGE - 1);
  g.lineTo(SHAFT_R, ICE_Y);
  g.stroke();
}
