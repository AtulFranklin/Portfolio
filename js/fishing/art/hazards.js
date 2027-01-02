// shark, eel, jellyfish and trash can
import { INK, ellipse, fillAndOutline, seeded, setInk } from "./canvas.js";
import { drawFin } from "./fish.js";

/* ---- shark ---- */
function sharkBody(g) {
  g.beginPath();
  g.moveTo(116, 5);
  g.bezierCurveTo(112, -13, 82, -30, 32, -32);
  g.bezierCurveTo(-20, -33, -60, -20, -88, -6);
  g.quadraticCurveTo(-93, 0, -88, 6);
  g.bezierCurveTo(-60, 20, -12, 33, 40, 30);
  g.bezierCurveTo(80, 27, 108, 20, 116, 5);
  g.closePath();
}

function drawShark(g, t) {
  const sw = Math.sin(t * 6) * 0.2;
  // tail
  g.save();
  g.translate(-86, 0);
  g.rotate(sw);
  drawFin(
    g,
    [
      [0, -5],
      [-14, -18],
      [-34, -40],
      [-26, -12],
      [-22, 0],
      [-24, 10],
      [-30, 28],
      [-14, 12],
      [0, 5],
    ],
    "#6b7c8b",
  );
  g.restore();
  // far pectoral
  drawFin(
    g,
    [
      [52, 20],
      [44, 34],
      [34, 40],
      [38, 30],
      [36, 22],
    ],
    "#5e6e7c",
    2,
  );
  // dorsal fins
  drawFin(
    g,
    [
      [14, -31],
      [0, -48],
      [-14, -66],
      [-16, -44],
      [-38, -27],
    ],
    "#6b7c8b",
  );
  drawFin(
    g,
    [
      [-60, -16],
      [-66, -24],
      [-72, -26],
      [-71, -18],
      [-74, -11],
    ],
    "#6b7c8b",
    2,
  );
  drawFin(
    g,
    [
      [-56, 18],
      [-64, 25],
      [-70, 27],
      [-69, 20],
      [-72, 13],
    ],
    "#6b7c8b",
    2,
  );
  // body
  sharkBody(g);
  g.fillStyle = "#7d8e9d";
  g.fill();
  g.save();
  sharkBody(g);
  g.clip();
  g.fillStyle = "#5f7080";
  ellipse(g, 0, -34, 120, 18);
  g.fill();
  g.fillStyle = "#eef2f4";
  g.beginPath();
  g.moveTo(-90, 4);
  g.bezierCurveTo(-40, 6, 20, 2, 60, 8);
  g.bezierCurveTo(90, 10, 110, 4, 120, 6);
  g.lineTo(120, 40);
  g.lineTo(-90, 40);
  g.closePath();
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.35)";
  ellipse(g, 10, -18, 50, 3.5);
  g.fill();
  // mouth
  g.beginPath();
  g.moveTo(64, 13);
  g.quadraticCurveTo(90, 26, 112, 10);
  g.quadraticCurveTo(90, 17, 64, 13);
  g.closePath();
  g.fillStyle = "#6e2b33";
  g.fill();
  g.restore();
  sharkBody(g);
  setInk(g);
  g.stroke();
  // teeth
  g.fillStyle = "#ffffff";
  setInk(g, 1.4);
  for (let i = 0; i < 6; i++) {
    const tx = 70 + i * 6.6;
    g.beginPath();
    g.moveTo(tx, 14.5 + i * 0.5 - (i > 3 ? (i - 3) * 1.6 : 0));
    g.lineTo(tx + 3.2, 21 - (i > 3 ? (i - 3) * 2 : 0));
    g.lineTo(tx + 6.2, 15 + i * 0.4 - (i > 3 ? (i - 3) * 1.8 : 0));
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.beginPath();
  g.moveTo(64, 13);
  g.quadraticCurveTo(90, 26, 112, 10);
  setInk(g, 2.2);
  g.stroke();
  g.beginPath();
  g.moveTo(64, 13);
  g.quadraticCurveTo(60, 12, 58, 9);
  g.stroke();
  // gills
  g.strokeStyle = "rgba(20,32,43,0.6)";
  g.lineWidth = 1.8;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(40 + i * 7, -4);
    g.quadraticCurveTo(43 + i * 7, 4, 40 + i * 7, 12);
    g.stroke();
  }
  // near pectoral
  drawFin(
    g,
    [
      [40, 20],
      [26, 38],
      [10, 54],
      [14, 34],
      [12, 24],
    ],
    "#6b7c8b",
  );
  // eye + brow
  ellipse(g, 86, -7, 5.4, 5.4);
  fillAndOutline(g, "#ffffff", 2);
  ellipse(g, 87.5, -6.2, 2.8, 2.8);
  g.fillStyle = INK;
  g.fill();
  g.fillStyle = "#ffffff";
  g.fillRect(87.6, -8.2, 1.2, 1.2);
  g.beginPath();
  g.moveTo(77, -16);
  g.lineTo(95, -10);
  setInk(g, 3);
  g.stroke();
  // nostril
  g.fillStyle = INK;
  ellipse(g, 108, -3, 1.6, 1);
  g.fill();
}

/* ---- eel ---- */
function drawEel(g, t) {
  const n = 22;
  let i;
  const top = [];
  const bot = [];
  const pts = [];
  const nx = [];
  const ny = [];
  const wd = [];
  for (i = 0; i <= n; i++) {
    const s = i / n;
    pts.push([-80 + s * 140, Math.sin(s * 9.5 - t * 6) * 7 * (1 - s * 0.6)]);
  }
  for (i = 0; i <= n; i++) {
    const s = i / n;
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.sqrt(dx * dx + dy * dy) || 1;
    nx.push(-dy / l);
    ny.push(dx / l);
    wd.push(1.2 + 6.3 * s ** 0.5);
    top.push([pts[i][0] - nx[i] * wd[i], pts[i][1] - ny[i] * wd[i]]);
    bot.push([pts[i][0] + nx[i] * wd[i], pts[i][1] + ny[i] * wd[i]]);
  }
  // fin ribbons
  const ribbon = function (side) {
    g.beginPath();
    for (i = 1; i <= 17; i++) {
      const f = 3.2 * Math.sin(((i - 1) / 16) * Math.PI) + 1;
      const e = side < 0 ? top[i] : bot[i];
      const fx = e[0] + nx[i] * side * f;
      const fy = e[1] + ny[i] * side * f;
      if (i === 1) g.moveTo(fx, fy);
      else g.lineTo(fx, fy);
    }
    for (i = 17; i >= 1; i--) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    fillAndOutline(g, "#5f9a55", 1.6);
  };
  ribbon(-1);
  ribbon(1);
  const outline = function () {
    g.beginPath();
    g.moveTo(top[0][0], top[0][1]);
    for (i = 1; i <= n; i++) g.lineTo(top[i][0], top[i][1]);
    for (i = n; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]);
    g.closePath();
  };
  outline();
  g.fillStyle = "#2f5d3a";
  g.fill();
  g.save();
  outline();
  g.clip();
  g.strokeStyle = "#9cbf5e";
  g.lineWidth = 3.4;
  g.lineCap = "round";
  g.beginPath();
  for (i = 2; i <= n; i++) {
    const bx = bot[i][0] * 0.75 + pts[i][0] * 0.25;
    const by = bot[i][1] * 0.75 + pts[i][1] * 0.25;
    if (i === 2) g.moveTo(bx, by);
    else g.lineTo(bx, by);
  }
  g.stroke();
  g.fillStyle = "rgba(170,230,140,0.4)";
  for (i = 3; i < n; i += 2) {
    ellipse(g, pts[i][0], pts[i][1] - wd[i] * 0.35, 1.8, 1.1);
    g.fill();
  }
  g.restore();
  outline();
  setInk(g);
  g.stroke();
  // head
  const hp = pts[n];
  const ang = Math.atan2(pts[n][1] - pts[n - 2][1], pts[n][0] - pts[n - 2][0]);
  g.save();
  g.translate(hp[0], hp[1]);
  g.rotate(ang);
  const hd = function () {
    g.beginPath();
    g.moveTo(-4, -7.5);
    g.bezierCurveTo(8, -10, 19, -7, 21, -1);
    g.quadraticCurveTo(21, 4, 15, 6);
    g.bezierCurveTo(8, 9, 0, 9, -4, 7.5);
    g.closePath();
  };
  hd();
  g.fillStyle = "#2f5d3a";
  g.fill();
  g.save();
  hd();
  g.clip();
  g.fillStyle = "#9cbf5e";
  ellipse(g, 6, 9, 14, 4);
  g.fill();
  g.restore();
  hd();
  setInk(g);
  g.stroke();
  g.beginPath();
  g.moveTo(20, 2);
  g.quadraticCurveTo(13, 4.5, 7, 3);
  setInk(g, 1.6);
  g.stroke();
  ellipse(g, 10, -3, 3.6, 3.4);
  fillAndOutline(g, "#ffd23f", 1.8);
  g.fillStyle = INK;
  g.fillRect(9.8, -5.8, 1.4, 5.4);
  g.fillStyle = INK;
  ellipse(g, 18, -3.5, 0.9, 0.9);
  g.fill();
  g.restore();
  // sparks
  for (let k = 0; k < 3; k++) {
    const ph = Math.floor(t * 8 + k * 2.3);
    if (seeded(ph * 1.7 + k) < 0.35) continue;
    const si = 3 + Math.floor(seeded(ph + k * 5) * (n - 5));
    const sd = seeded(ph + 3) < 0.5 ? -1 : 1;
    const sx = pts[si][0] + nx[si] * sd * 14;
    const sy = pts[si][1] + ny[si] * sd * 14;
    spark(g, sx, sy, 6, ph);
  }
}

function spark(g, x, y, r, seed) {
  const pts = [];
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + seeded(seed + i) * 0.6;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  g.moveTo(pts[0][0], pts[0][1]);
  g.lineTo(x + 1, y - 1);
  g.lineTo(pts[2][0], pts[2][1]);
  g.moveTo(pts[1][0], pts[1][1]);
  g.lineTo(x - 1, y + 1);
  g.lineTo(pts[3][0], pts[3][1]);
  g.lineCap = "round";
  g.strokeStyle = INK;
  g.lineWidth = 3.4;
  g.stroke();
  g.strokeStyle = "#ffe14d";
  g.lineWidth = 1.6;
  g.stroke();
}

/* ---- jellyfish ---- */
function drawJelly(g, t) {
  const pu = Math.sin(t * 3.2);
  const rx = 27 * (1 + pu * 0.07);
  const ry = 13.5 * (1 - pu * 0.08);
  const by = -8;
  let k;
  // tentacles
  for (let i = 0; i < 5; i++) {
    const x0 = -18 + i * 9;
    g.beginPath();
    g.moveTo(x0, by);
    for (k = 1; k <= 8; k++) {
      const y = by + (k * (46 - Math.abs(i - 2) * 4)) / 8;
      const x = x0 * (1 - k * 0.04) + Math.sin(t * 2.6 + k * 0.9 + i * 1.3) * (1 + k * 0.6);
      g.lineTo(x, y);
    }
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = "rgba(20,32,43,0.75)";
    g.lineWidth = 3.4;
    g.stroke();
    g.strokeStyle = "#f2b4e4";
    g.lineWidth = 1.6;
    g.stroke();
  }
  // oral arms
  for (let i = 0; i < 2; i++) {
    const x0 = i ? 6 : -6;
    g.beginPath();
    g.moveTo(x0, by);
    for (k = 1; k <= 6; k++) {
      g.lineTo(x0 + Math.sin(t * 3 + k * 1.2 + i * 2) * 3.5, by + k * 5);
    }
    g.strokeStyle = "rgba(20,32,43,0.75)";
    g.lineWidth = 7.5;
    g.stroke();
    g.strokeStyle = "#c37ad6";
    g.lineWidth = 4.5;
    g.stroke();
  }
  // bell
  const bell = function () {
    g.beginPath();
    g.moveTo(-rx, by);
    g.bezierCurveTo(-rx, by - ry * 3, rx, by - ry * 3, rx, by);
    for (k = 0; k < 5; k++) {
      const xa = rx - ((k + 0.5) * rx * 2) / 5;
      const xb = rx - ((k + 1) * rx * 2) / 5;
      g.quadraticCurveTo(xa, by + 6, xb, by);
    }
    g.closePath();
  };
  const gr = g.createRadialGradient(-6, by - ry * 1.8, 2, 0, by - ry, rx * 1.2);
  gr.addColorStop(0, "rgba(252,222,250,0.95)");
  gr.addColorStop(0.6, "rgba(214,140,230,0.82)");
  gr.addColorStop(1, "rgba(170,96,205,0.85)");
  bell();
  g.fillStyle = gr;
  g.fill();
  g.save();
  bell();
  g.clip();
  g.strokeStyle = "rgba(240,160,220,0.9)";
  g.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    ellipse(g, -12 + i * 8, by - ry * 0.9, 3, 3.6);
    g.stroke();
  }
  g.fillStyle = "rgba(255,255,255,0.18)";
  ellipse(g, 0, by - ry * 0.7, rx * 0.65, ry * 1.1);
  g.fill();
  g.restore();
  bell();
  setInk(g);
  g.stroke();
  // shine
  g.strokeStyle = "rgba(255,255,255,0.9)";
  g.lineWidth = 2.4;
  g.lineCap = "round";
  g.beginPath();
  g.ellipse(0, by, rx * 0.7, ry * 1.9, 0, Math.PI * 1.18, Math.PI * 1.4);
  g.stroke();
}

/* ---- trash can ---- */
function drawTrash(g, t) {
  // bubbles
  g.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    const b = (t * 0.9 + i * 0.33) % 1;
    ellipse(g, -6 + i * 7 + Math.sin(t * 3 + i) * 2, -30 - b * 26, 1.6 + i * 0.6, 1.6 + i * 0.6);
    g.strokeStyle = `rgba(230,248,255,${(0.8 * (1 - b)).toFixed(3)})`;
    g.stroke();
  }
  g.save();
  g.rotate(Math.sin(t * 0.9) * 0.32);
  const body = function () {
    g.beginPath();
    g.moveTo(-19, -16);
    g.lineTo(19, -16);
    g.lineTo(16, 4);
    g.quadraticCurveTo(10, 8, 15, 12);
    g.lineTo(15, 27);
    g.lineTo(-16, 27);
    g.closePath();
  };
  body();
  const gr = g.createLinearGradient(-19, 0, 19, 0);
  gr.addColorStop(0, "#6f7b84");
  gr.addColorStop(0.3, "#c2cbd1");
  gr.addColorStop(0.55, "#9aa6ae");
  gr.addColorStop(1, "#66727b");
  g.fillStyle = gr;
  g.fill();
  g.save();
  body();
  g.clip();
  g.strokeStyle = "rgba(20,32,43,0.35)";
  g.lineWidth = 1.4;
  for (let i = -12; i <= 12; i += 6) {
    g.beginPath();
    g.moveTo(i, -14);
    g.lineTo(i * 0.88, 26);
    g.stroke();
  }
  g.fillStyle = "rgba(20,32,43,0.18)";
  ellipse(g, 13, 8, 6, 5);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.4)";
  g.fillRect(-12, -12, 3, 36);
  // rust
  g.fillStyle = "rgba(160,92,40,0.45)";
  ellipse(g, -8, 20, 4, 2.5);
  g.fill();
  g.restore();
  body();
  setInk(g);
  g.stroke();
  // rim bands
  g.beginPath();
  g.rect(-20, -18, 40, 4.5);
  fillAndOutline(g, "#8d99a2", 2);
  g.beginPath();
  g.moveTo(-16.5, 22);
  g.lineTo(15.5, 22);
  setInk(g, 1.8);
  g.stroke();
  // fish bone poking out
  g.save();
  g.translate(8, -20);
  g.rotate(-0.7);
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, -14);
  g.stroke();
  g.strokeStyle = "#f4efe2";
  g.lineWidth = 1.8;
  g.stroke();
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(-3.5, -3 - i * 4);
    g.lineTo(3.5, -3 - i * 4);
    g.strokeStyle = INK;
    g.lineWidth = 3.4;
    g.stroke();
    g.strokeStyle = "#f4efe2";
    g.lineWidth = 1.4;
    g.stroke();
  }
  g.beginPath();
  g.moveTo(0, -14);
  g.lineTo(-3.5, -19);
  g.lineTo(3.5, -19);
  g.closePath();
  fillAndOutline(g, "#f4efe2", 1.8);
  g.restore();
  // lid
  g.save();
  g.translate(-4, -22);
  g.rotate(-0.32);
  g.beginPath();
  g.moveTo(-22, 2);
  g.quadraticCurveTo(0, -7, 22, 2);
  g.lineTo(22, 4.5);
  g.lineTo(-22, 4.5);
  g.closePath();
  fillAndOutline(g, "#a9b4bb");
  g.beginPath();
  g.moveTo(-5, -2.5);
  g.quadraticCurveTo(0, -9, 5, -2.5);
  setInk(g, 2.2);
  g.stroke();
  g.restore();
  g.restore();
}

export function drawHazard(g, kind, x, y, dir, t) {
  dir = dir < 0 ? -1 : 1;
  t = t || 0;
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  if (kind === "shark") drawShark(g, t);
  else if (kind === "eel") drawEel(g, t);
  else if (kind === "jelly") drawJelly(g, t);
  else drawTrash(g, t);
  g.restore();
}
