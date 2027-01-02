// tuna, grouper and swordfish
import { INK, MOUTH, TAU, ellipse, fillAndOutline, seeded, setInk } from "./canvas.js";

/* ---- fish parts ---- */
function drawEye(g, x, y, r, shock) {
  ellipse(g, x, y, r, r);
  fillAndOutline(g, "#ffffff", 2);
  const pr = shock ? r * 0.3 : r * 0.56;
  const px = x + r * (shock ? 0.05 : 0.22);
  const py = y + (shock ? 0 : 0.2);
  ellipse(g, px, py, pr, pr);
  g.fillStyle = INK;
  g.fill();
  ellipse(g, px + pr * 0.3, py - pr * 0.4, Math.max(0.7, pr * 0.38), Math.max(0.7, pr * 0.38));
  g.fillStyle = "#ffffff";
  g.fill();
}

function sideFin(g, x, y, len, rot, fill, edge) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  g.moveTo(0, -2.5);
  g.bezierCurveTo(-len * 0.4, -4, -len, -2, -len, 1.5);
  g.bezierCurveTo(-len * 0.85, len * 0.42, -len * 0.3, len * 0.3, 0, 2.5);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 1.6;
  g.lineJoin = "round";
  g.stroke();
  g.strokeStyle = edge;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-1, 0);
  g.lineTo(-len * 0.75, 0.5);
  g.moveTo(-1, 1);
  g.lineTo(-len * 0.6, len * 0.25);
  g.stroke();
  g.restore();
}

export function drawFin(g, pts, fill, w) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  g.closePath();
  fillAndOutline(g, fill, w);
}

/* ---- tuna ---- */
function tunaBody(g) {
  g.beginPath();
  g.moveTo(33, 2);
  g.bezierCurveTo(31, -11, 8, -16, -10, -13.5);
  g.bezierCurveTo(-22, -11, -28, -4, -31, 0);
  g.bezierCurveTo(-28, 4, -22, 10, -10, 13.5);
  g.bezierCurveTo(8, 16, 30, 13, 33, 2);
  g.closePath();
}

export function drawTuna(g, sw, shock, tt) {
  // tail
  g.save();
  g.translate(-28, 0);
  g.rotate(sw);
  drawFin(
    g,
    [
      [0, -3],
      [-8, -6],
      [-17, -15],
      [-12, -4],
      [-11, 0],
      [-12, 4],
      [-17, 15],
      [-8, 6],
      [0, 3],
    ],
    "#e0a22e",
  );
  g.restore();
  // dorsal + anal fins
  drawFin(
    g,
    [
      [4, -13],
      [-4, -25],
      [-14, -21],
      [-12, -16],
      [-13, -11],
    ],
    "#c4831d",
  );
  drawFin(
    g,
    [
      [-4, 12],
      [-10, 20],
      [-17, 17],
      [-15, 13],
      [-15, 9],
    ],
    "#e0a22e",
    2,
  );
  // body
  tunaBody(g);
  g.fillStyle = "#f2c14e";
  g.fill();
  g.save();
  tunaBody(g);
  g.clip();
  g.fillStyle = "#c98a1f";
  g.beginPath();
  g.moveTo(-40, -3);
  g.bezierCurveTo(-10, -7, 12, -9, 40, -6);
  g.lineTo(40, -30);
  g.lineTo(-40, -30);
  g.closePath();
  g.fill();
  g.fillStyle = "#fbe7a6";
  ellipse(g, 4, 12, 30, 7);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.4)";
  ellipse(g, 0, -7, 13, 2);
  g.fill();
  // finlets
  g.fillStyle = "#f2c14e";
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(-14 - i * 5, -9 + i * 2.4);
    g.lineTo(-17 - i * 5, -12 + i * 2.4);
    g.lineTo(-18 - i * 5, -7.5 + i * 2.4);
    g.fill();
  }
  g.restore();
  tunaBody(g);
  setInk(g);
  g.stroke();
  // gill
  g.beginPath();
  g.arc(4, 1, 9, -0.9, 0.9);
  g.strokeStyle = "rgba(20,32,43,0.55)";
  g.lineWidth = 1.6;
  g.stroke();
  // pectoral
  sideFin(g, 7, 6, 11, 0.7 + Math.sin((tt || 0) * 7) * 0.25, "rgba(255,236,170,0.9)", "#c4831d");
  drawEye(g, 19, -3, 6, shock);
  // mouth
  g.beginPath();
  if (shock) {
    ellipse(g, 30, 5, 2, 2.4);
    g.fillStyle = "#7a2b2b";
    g.fill();
    setInk(g, 1.6);
    g.stroke();
  } else {
    g.moveTo(32.5, 3.5);
    g.quadraticCurveTo(29, 7, 25.5, 5.2);
    setInk(g, 1.8);
    g.stroke();
  }
}

/* ---- grouper ---- */
function grouperBody(g) {
  g.beginPath();
  g.moveTo(49, -5);
  g.bezierCurveTo(44, -25, 10, -30, -18, -24);
  g.bezierCurveTo(-36, -20, -46, -10, -50, -1);
  g.bezierCurveTo(-46, 10, -34, 20, -16, 24);
  g.bezierCurveTo(12, 30, 44, 22, 49, 10);
  g.closePath();
}

export function drawGrouper(g, sw, shock, tt) {
  // tail
  g.save();
  g.translate(-46, 0);
  g.rotate(sw * 0.8);
  drawFin(
    g,
    [
      [0, -8],
      [-12, -18],
      [-22, -14],
      [-17, 0],
      [-22, 14],
      [-12, 18],
      [0, 8],
    ],
    "#c94a40",
  );
  g.strokeStyle = "rgba(20,32,43,0.35)";
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-3, -3);
  g.lineTo(-16, -9);
  g.moveTo(-3, 3);
  g.lineTo(-16, 9);
  g.stroke();
  g.restore();
  // dorsal fin
  g.beginPath();
  g.moveTo(14, -25);
  g.quadraticCurveTo(8, -36, 0, -31);
  g.quadraticCurveTo(-6, -37, -12, -30);
  g.quadraticCurveTo(-19, -35, -24, -27);
  g.quadraticCurveTo(-32, -30, -38, -17);
  g.closePath();
  fillAndOutline(g, "#c94a40");
  // anal + pelvic fins
  drawFin(
    g,
    [
      [-14, 22],
      [-24, 33],
      [-34, 24],
      [-32, 20],
      [-30, 14],
    ],
    "#c94a40",
    2,
  );
  drawFin(
    g,
    [
      [14, 22],
      [8, 34],
      [0, 30],
      [2, 26],
      [2, 22],
    ],
    "#c94a40",
    2,
  );
  // body
  grouperBody(g);
  g.fillStyle = "#e45b4f";
  g.fill();
  g.save();
  grouperBody(g);
  g.clip();
  g.fillStyle = "#f6a48f";
  ellipse(g, 4, 24, 46, 11);
  g.fill();
  g.fillStyle = "rgba(150,40,35,0.35)";
  ellipse(g, -6, -26, 52, 12);
  g.fill();
  const sp = [
    [-30, -6, 3],
    [-18, -12, 3.6],
    [-6, -16, 3],
    [-22, 6, 3.2],
    [-8, 0, 3.8],
    [6, -8, 3],
    [-34, 6, 2.4],
    [8, 10, 2.8],
    [20, -16, 2.4],
    [-12, 13, 2.4],
  ];
  for (let i = 0; i < sp.length; i++) {
    ellipse(g, sp[i][0], sp[i][1], sp[i][2], sp[i][2] * 0.9);
    g.fillStyle = i % 3 === 2 ? "rgba(255,214,190,0.75)" : "#b23a33";
    g.fill();
  }
  g.fillStyle = "rgba(255,255,255,0.3)";
  ellipse(g, 6, -16, 18, 3);
  g.fill();
  g.restore();
  grouperBody(g);
  setInk(g);
  g.stroke();
  // gill
  g.beginPath();
  g.arc(14, 1, 16, -1, 1);
  g.strokeStyle = "rgba(20,32,43,0.55)";
  g.lineWidth = 1.8;
  g.stroke();
  // pectoral
  sideFin(g, 16, 11, 17, 0.75 + Math.sin((tt || 0) * 5) * 0.25, "rgba(255,190,170,0.85)", "#b23a33");
  // lips
  const lo = shock ? 2.5 : 0;
  g.beginPath();
  g.ellipse(50, -2 - lo * 0.4, 6.5, 4.4, -0.2, 0, TAU);
  fillAndOutline(g, "#f39a88");
  g.beginPath();
  g.ellipse(49, 7 + lo, 7, 4.8, 0.2, 0, TAU);
  fillAndOutline(g, "#f39a88");
  if (shock) {
    ellipse(g, 53, 2.5, 2.2, 1.8);
    g.fillStyle = "#6e2323";
    g.fill();
  }
  drawEye(g, 30, -9, 6.4, shock);
  // brow
  g.beginPath();
  g.moveTo(23, -17);
  g.quadraticCurveTo(30, -20, 37, -16);
  setInk(g, 2.4);
  g.stroke();
}

/* ---- swordfish ---- */
function swordfishBody(g) {
  g.beginPath();
  g.moveTo(47, -1);
  g.bezierCurveTo(40, -15, 12, -19, -14, -16);
  g.bezierCurveTo(-34, -13, -46, -6, -54, -1);
  g.bezierCurveTo(-46, 5, -34, 12, -14, 15);
  g.bezierCurveTo(12, 18, 40, 13, 47, 3);
  g.closePath();
}

export function drawSwordfish(g, sw, shock, tt) {
  // tail
  g.save();
  g.translate(-52, 0);
  g.rotate(sw * 0.7);
  drawFin(
    g,
    [
      [0, -2],
      [-12, -10],
      [-27, -25],
      [-18, -8],
      [-16, 0],
      [-18, 8],
      [-27, 25],
      [-12, 10],
      [0, 2],
    ],
    "#2f557a",
  );
  g.restore();
  // tall dorsal
  drawFin(
    g,
    [
      [18, -15],
      [10, -34],
      [-2, -44],
      [0, -30],
      [-14, -15],
    ],
    "#2f557a",
  );
  drawFin(
    g,
    [
      [-40, -7],
      [-44, -14],
      [-48, -12],
      [-46, -8],
      [-46, -4],
    ],
    "#2f557a",
    2,
  );
  // bill
  g.beginPath();
  g.moveTo(44, -4);
  g.lineTo(80, -1.2);
  g.lineTo(80, 0.4);
  g.lineTo(44, 3);
  g.closePath();
  fillAndOutline(g, "#3d6386", 2.2);
  // body
  swordfishBody(g);
  g.fillStyle = "#5584ad";
  g.fill();
  g.save();
  swordfishBody(g);
  g.clip();
  g.fillStyle = "#2f557a";
  g.beginPath();
  g.moveTo(-60, -2);
  g.bezierCurveTo(-20, -5, 10, -7, 50, -5);
  g.lineTo(50, -30);
  g.lineTo(-60, -30);
  g.closePath();
  g.fill();
  g.fillStyle = "#dfe8ee";
  ellipse(g, 2, 13, 50, 8);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.45)";
  ellipse(g, -2, -4, 26, 1.8);
  g.fill();
  g.restore();
  swordfishBody(g);
  setInk(g);
  g.stroke();
  // gill
  g.beginPath();
  g.arc(22, 1, 9, -0.9, 0.9);
  g.strokeStyle = "rgba(20,32,43,0.55)";
  g.lineWidth = 1.6;
  g.stroke();
  // pectoral
  sideFin(g, 22, 7, 22, 0.55 + Math.sin((tt || 0) * 8) * 0.15, "rgba(200,220,236,0.85)", "#2f557a");
  drawEye(g, 32, -4.5, 4.8, shock);
  g.beginPath();
  g.moveTo(45, 2.5);
  g.lineTo(38, 4.2);
  setInk(g, 1.6);
  g.stroke();
}

function streaks(g, t) {
  g.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const y = [-11, -3, 5, 12][i];
    const off = (t * 260 + i * 37) % 70;
    const len = 24 + seeded(i + 5) * 26;
    g.strokeStyle = `rgba(240,250,255,${(0.6 - off / 140).toFixed(3)})`;
    g.lineWidth = i % 2 ? 2 : 2.6;
    g.beginPath();
    g.moveTo(-84 - off, y);
    g.lineTo(-84 - off - len, y);
    g.stroke();
  }
}

/* ---- fish ---- */
export function drawFish(g, kind, x, y, dir, t, hooked) {
  dir = dir < 0 ? -1 : 1;
  t = t || 0;
  const ph = (x * 0.013 + y * 0.029) % 7;
  g.save();
  g.translate(x, y);
  let sw;
  let tt = t + ph;
  if (hooked) {
    g.rotate(Math.sin(t * 12) * 0.2 + Math.sin(t * 4.7) * 0.1);
    g.scale(dir, 1);
    g.rotate(-Math.PI / 2);
    g.translate(-(MOUTH[kind] || 30), 0);
    sw = Math.sin(t * 22) * 0.45;
    tt = t * 2.2;
  } else {
    g.scale(dir, 1);
    sw = Math.sin(tt * (kind === "swordfish" ? 16 : 8)) * 0.28;
  }
  if (kind === "grouper") drawGrouper(g, sw, !!hooked, tt);
  else if (kind === "swordfish") {
    if (!hooked) streaks(g, t);
    drawSwordfish(g, sw, !!hooked, tt);
  } else drawTuna(g, sw, !!hooked, tt);
  g.restore();
}
