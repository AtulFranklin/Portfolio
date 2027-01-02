// fish crate, worm can, fishing line and hook
import { INK, clamp, drawCached, ellipse, fillAndOutline, setInk } from "./canvas.js";
import { drawGrouper, drawSwordfish, drawTuna } from "./fish.js";

/* ---- crate ---- */
const PILE = [
  [96, 75, -0.15, 0],
  [128, 76, 0.1, 0],
  [160, 75, -0.05, 1],
  [190, 74, 0.2, 0],
  [110, 68, 0.2, 0],
  [142, 67, -0.12, 2],
  [176, 68, 0.15, 0],
  [92, 66, -0.35, 0],
  [124, 60, -0.1, 0],
  [156, 59, 0.12, 1],
  [190, 63, 0.4, 0],
  [138, 53, 0.18, 0],
  [170, 53, -0.2, 0],
  [108, 56, -0.3, 0],
  [152, 47, -0.06, 2],
  [124, 48, 0.1, 0],
];

function crateStatic(count) {
  return function (g) {
    const n = Math.min(count, PILE.length);
    // inner back
    g.fillStyle = "#5b3b20";
    g.beginPath();
    g.moveTo(72, 76);
    g.lineTo(80, 68);
    g.lineTo(200, 68);
    g.lineTo(208, 76);
    g.closePath();
    g.fill();
    setInk(g);
    g.stroke();
    // pile
    for (let i = 0; i < n; i++) {
      const p = PILE[i];
      g.save();
      g.translate(p[0], p[1]);
      g.rotate(p[2]);
      if (i % 2) g.scale(-1, 1);
      if (p[3] === 1) {
        g.scale(0.38, 0.38);
        drawGrouper(g, 0.1, false, 0);
      } else if (p[3] === 2) {
        g.scale(0.3, 0.3);
        drawSwordfish(g, 0.1, false, 0);
      } else {
        g.scale(0.48, 0.48);
        drawTuna(g, 0.15, false, 0);
      }
      g.restore();
    }
    // spill on the ice
    if (count > PILE.length) {
      g.save();
      g.translate(236, 113);
      g.rotate(0.08);
      g.scale(0.5, 0.5);
      drawTuna(g, 0.2, false, 0);
      g.restore();
    }
    if (count > PILE.length + 6) {
      g.save();
      g.translate(50, 114);
      g.rotate(-0.05);
      g.scale(-0.42, 0.42);
      drawGrouper(g, 0.2, false, 0);
      g.restore();
    }
    // shadow
    ellipse(g, 140, 119, 76, 4);
    g.fillStyle = "rgba(120,150,175,0.35)";
    g.fill();
    // front boards
    const gr = g.createLinearGradient(0, 74, 0, 119);
    gr.addColorStop(0, "#c88b4e");
    gr.addColorStop(1, "#a96c36");
    g.fillStyle = gr;
    g.beginPath();
    g.rect(72, 74, 136, 45);
    g.fill();
    g.strokeStyle = "rgba(20,32,43,0.55)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(72, 89);
    g.lineTo(208, 89);
    g.moveTo(72, 104);
    g.lineTo(208, 104);
    g.stroke();
    // grain
    g.strokeStyle = "rgba(110,62,24,0.35)";
    g.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(84 + i * 21, 78 + (i % 3) * 15);
      g.quadraticCurveTo(94 + i * 21, 76 + (i % 3) * 15, 104 + i * 21, 79 + (i % 3) * 15);
      g.stroke();
    }
    // corner posts
    g.fillStyle = "#8f5a2b";
    g.fillRect(72, 74, 10, 45);
    g.fillRect(198, 74, 10, 45);
    g.fillStyle = "rgba(255,230,190,0.35)";
    g.fillRect(74, 76, 2, 41);
    g.fillRect(200, 76, 2, 41);
    // nails
    g.fillStyle = INK;
    for (let i = 0; i < 3; i++) {
      g.fillRect(76, 80 + i * 15, 2, 2);
      g.fillRect(202, 80 + i * 15, 2, 2);
    }
    g.beginPath();
    g.rect(72, 74, 136, 45);
    setInk(g);
    g.stroke();
    g.beginPath();
    g.moveTo(82, 74);
    g.lineTo(82, 119);
    g.moveTo(198, 74);
    g.lineTo(198, 119);
    g.lineWidth = 1.8;
    g.stroke();
    // painted count
    const label = `${count} FISH`;
    const fsz = label.length > 7 ? 15 : 17;
    g.save();
    g.translate(140, 98);
    g.rotate(-0.03);
    g.font = `bold ${fsz}px "Trebuchet MS", Verdana, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "rgba(60,30,10,0.35)";
    g.fillText(label, 1, 1.5);
    g.fillStyle = "#f6ecd2";
    g.fillText(label, 0, 0);
    g.restore();
  };
}

export function drawCrate(g, count) {
  count = Math.max(0, Math.floor(count || 0));
  drawCached(g, `crate${count}`, 10, 20, 260, 104, crateStatic(count));
}

/* ---- worm can ---- */
function canStatic(g) {
  ellipse(g, 722, 119, 20, 3.5);
  g.fillStyle = "rgba(120,150,175,0.35)";
  g.fill();
  // lid flap
  g.beginPath();
  g.moveTo(735, 97);
  g.quadraticCurveTo(748, 84, 744, 76);
  g.quadraticCurveTo(733, 82, 731, 96);
  g.closePath();
  fillAndOutline(g, "#c9d3da", 2);
  // body
  const gr = g.createLinearGradient(708, 0, 736, 0);
  gr.addColorStop(0, "#8e9aa4");
  gr.addColorStop(0.35, "#dfe6eb");
  gr.addColorStop(1, "#7f8b95");
  g.beginPath();
  g.moveTo(708, 97);
  g.lineTo(708, 117);
  g.ellipse(722, 117, 14, 3, 0, Math.PI, 0, true);
  g.lineTo(736, 97);
  g.closePath();
  g.fillStyle = gr;
  g.fill();
  // label
  g.fillStyle = "#c8463c";
  g.fillRect(708, 101, 28, 11);
  g.fillStyle = "#f2c14e";
  g.fillRect(708, 101, 28, 2);
  g.fillRect(708, 110, 28, 2);
  g.strokeStyle = "#f9b8c0";
  g.lineWidth = 2.2;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(713, 107);
  g.quadraticCurveTo(717, 103, 721, 107);
  g.quadraticCurveTo(725, 111, 730, 106);
  g.stroke();
  g.beginPath();
  g.moveTo(708, 97);
  g.lineTo(708, 117);
  g.ellipse(722, 117, 14, 3, 0, Math.PI, 0, true);
  g.lineTo(736, 97);
  setInk(g);
  g.stroke();
  // rim + dirt
  ellipse(g, 722, 97, 14, 3.5);
  fillAndOutline(g, "#5a3a22", 2.2);
  g.fillStyle = "#7a5233";
  ellipse(g, 719, 97, 6, 1.4);
  g.fill();
}

export function drawWorm(g, pts, w) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  }
  g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = w + 2.4;
  g.stroke();
  g.strokeStyle = "#ef8f9c";
  g.lineWidth = w;
  g.stroke();
  g.strokeStyle = "rgba(255,220,226,0.8)";
  g.lineWidth = Math.max(1, w * 0.3);
  g.stroke();
}

export function drawWormCan(g, t) {
  drawCached(g, "can", 700, 70, 52, 54, canStatic);
  const s = Math.sin(t * 2.4);
  const s2 = Math.sin(t * 3.1 + 1);
  // worm peeking out
  drawWorm(
    g,
    [
      [718, 98],
      [717 + s * 1.5, 92],
      [719 + s * 4, 86],
      [721 + s * 6, 82],
    ],
    4,
  );
  const hx = 721 + s * 6;
  const hy = 82;
  g.fillStyle = INK;
  g.fillRect(hx - 1.6 + s * 0.4, hy - 1.4, 1.4, 1.4);
  g.fillRect(hx + 0.6 + s * 0.4, hy - 1.2, 1.4, 1.4);
  // worm over the rim
  drawWorm(
    g,
    [
      [725, 97],
      [730, 94],
      [735, 95 + s2],
      [737, 100 + s2 * 1.5],
    ],
    3.5,
  );
}

/* ---- line + hook ---- */
export function drawLine(g, x1, y1, x2, y2, slack) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (ny < 0 || (Math.abs(ny) < 0.2 && nx < 0)) {
    nx = -nx;
    ny = -ny;
  }
  const k = clamp(slack || 0, 0, 1) * len * 0.12;
  const cx = (x1 + x2) / 2 + nx * k;
  const cy = (y1 + y2) / 2 + ny * k;
  g.beginPath();
  g.moveTo(x1, y1);
  g.quadraticCurveTo(cx, cy, x2, y2);
  g.lineCap = "round";
  g.strokeStyle = "rgba(15,26,34,0.85)";
  g.lineWidth = 1.5;
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.35)";
  g.lineWidth = 0.6;
  g.stroke();
}

export function drawHook(g, x, y, baited, t) {
  t = t || 0;
  g.save();
  g.translate(x, y);
  // sinker
  ellipse(g, 0, -20, 3.2, 4.2);
  fillAndOutline(g, "#7b8792", 1.8);
  if (baited) {
    const a = Math.sin(t * 6);
    const b = Math.sin(t * 7.3 + 1);
    drawWorm(
      g,
      [
        [0, -6],
        [-5 + a, -3],
        [-4 + a, 4],
        [1, 7],
        [6 - b, 5],
        [7 - b * 2, 12 + b],
        [4 - b * 3, 17 + b],
      ],
      3.8,
    );
    drawWorm(
      g,
      [
        [0, -6],
        [5, -9 + a],
        [9, -6 + a * 1.5],
      ],
      3.2,
    );
  }
  // hook
  g.beginPath();
  g.moveTo(0, -14);
  g.lineTo(0, 3);
  g.quadraticCurveTo(0, 9, 5, 8);
  g.quadraticCurveTo(8.5, 7, 8, 1);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 3.6;
  g.stroke();
  g.strokeStyle = "#c9d3da";
  g.lineWidth = 1.6;
  g.stroke();
  g.beginPath();
  g.moveTo(8, 1);
  g.lineTo(5.5, 4);
  setInk(g, 1.8);
  g.stroke();
  ellipse(g, 0, -15, 2, 2);
  setInk(g, 1.6);
  g.stroke();
  g.restore();
}
