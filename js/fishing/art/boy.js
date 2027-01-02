// the boy with the rod
import { INK, ROD_TIP, TAU, drawLimb, ellipse, fillAndOutline, setInk } from "./canvas.js";

/* ---- boy ---- */
const SKIN = "#f3c9a4";
const SKIN_SH = "#e2a984";
const HAIR = "#2b2421";
const JACKET = "#d6503e";
const JACKET_SH = "#ad3a2c";
const SCARF = "#e8b84a";
const SCARF_SH = "#c48d2a";
const BEANIE = "#3f7f84";
const BEANIE_SH = "#2f6266";
const MITT = "#3f7f84";
const PANTS = "#2e3d55";
const ROD_BUTT = { x: 613, y: 89 };

function rodPoint(u, bend) {
  const cx = (ROD_BUTT.x + ROD_TIP.x) / 2 + 0.406 * bend * 2;
  const cy = (ROD_BUTT.y + ROD_TIP.y) / 2 - 0.914 * bend * 2;
  const a = (1 - u) * (1 - u);
  const b = 2 * u * (1 - u);
  const c = u * u;
  return [a * ROD_BUTT.x + b * cx + c * ROD_TIP.x, a * ROD_BUTT.y + b * cy + c * ROD_TIP.y];
}

function drawRod(g, bend) {
  const cx = (ROD_BUTT.x + ROD_TIP.x) / 2 + 0.406 * bend * 2;
  const cy = (ROD_BUTT.y + ROD_TIP.y) / 2 - 0.914 * bend * 2;
  const h = rodPoint(0.26, bend);
  // blank
  g.beginPath();
  g.moveTo(ROD_BUTT.x, ROD_BUTT.y);
  g.quadraticCurveTo(cx, cy, ROD_TIP.x, ROD_TIP.y);
  g.lineCap = "round";
  g.strokeStyle = INK;
  g.lineWidth = 4.2;
  g.stroke();
  g.strokeStyle = "#3c5a74";
  g.lineWidth = 1.8;
  g.stroke();
  // guides
  for (let i = 0; i < 3; i++) {
    const p = rodPoint(0.45 + i * 0.2, bend);
    ellipse(g, p[0] - 0.5, p[1] + 2.2, 1.6, 1.6);
    setInk(g, 1.3);
    g.stroke();
  }
  ellipse(g, ROD_TIP.x, ROD_TIP.y, 1.6, 1.6);
  g.fillStyle = "#f2c14e";
  g.fill();
  setInk(g, 1.2);
  g.stroke();
  // cork handle
  g.beginPath();
  g.moveTo(ROD_BUTT.x + 1, ROD_BUTT.y + 0.5);
  g.lineTo(h[0], h[1]);
  g.strokeStyle = INK;
  g.lineWidth = 7.5;
  g.stroke();
  g.strokeStyle = "#c99a5e";
  g.lineWidth = 3.5;
  g.stroke();
}

function drawReel(g, a) {
  const r = rodPoint(0.15, 0);
  const rx = r[0] - 0.406 * 6;
  const ry = r[1] + 0.914 * 6;
  ellipse(g, rx, ry, 5, 5);
  fillAndOutline(g, "#9aa6ae", 2);
  ellipse(g, rx, ry, 1.6, 1.6);
  g.fillStyle = INK;
  g.fill();
  const hx = rx + Math.cos(a) * 5;
  const hy = ry + Math.sin(a) * 5;
  g.beginPath();
  g.moveTo(rx, ry);
  g.lineTo(hx, hy);
  setInk(g, 1.8);
  g.stroke();
  return [hx, hy];
}

function drawMitten(g, x, y, rot) {
  g.save();
  g.translate(x, y);
  g.rotate(rot || 0);
  ellipse(g, 0, 0, 5.6, 5);
  fillAndOutline(g, MITT);
  g.beginPath();
  g.ellipse(-3.6, -3, 2.4, 2, -0.6, 0, TAU);
  fillAndOutline(g, MITT, 2);
  g.fillStyle = "#e9f0f3";
  g.fillRect(3.2, -4.2, 2.6, 8.4);
  g.restore();
}

export function drawBoy(g, t, mood) {
  mood = mood || "idle";
  let bob;
  let lx = 0;
  let ly = 0;
  let bend = 1.2;
  if (mood === "reel") {
    bob = Math.sin(t * 9) * 0.8;
    lx = 3;
    ly = -1;
    bend = 6 + Math.sin(t * 9) * 1.2;
  } else if (mood === "cheer") {
    bob = -Math.abs(Math.sin(t * 8)) * 3;
    bend = 2;
  } else if (mood === "sad") {
    bob = Math.sin(t * 1.4) * 0.6;
    lx = -2;
    ly = 3;
  } else {
    bob = Math.sin(t * 2.2) * 0.9;
  }
  const ox = lx;
  const oy = ly + bob;
  const blink = t % 3.7 < 0.12 || (t + 1.1) % 7.3 < 0.1;

  // bucket
  ellipse(g, 632, 119, 32, 3.6);
  g.fillStyle = "rgba(120,150,175,0.35)";
  g.fill();
  const bg = g.createLinearGradient(610, 0, 654, 0);
  bg.addColorStop(0, "#557a96");
  bg.addColorStop(0.35, "#8fb0c6");
  bg.addColorStop(1, "#4b6c86");
  g.beginPath();
  g.moveTo(615, 93);
  g.lineTo(649, 93);
  g.lineTo(654, 118);
  g.lineTo(610, 118);
  g.closePath();
  g.fillStyle = bg;
  g.fill();
  setInk(g);
  g.stroke();
  g.beginPath();
  g.rect(608.5, 112, 47, 6.5);
  fillAndOutline(g, "#6f92ab", 2);
  g.strokeStyle = "rgba(20,32,43,0.4)";
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(616.5, 100);
  g.lineTo(647.5, 100);
  g.stroke();
  // bucket handle
  g.beginPath();
  g.moveTo(612, 108);
  g.quadraticCurveTo(600, 112, 606, 117);
  setInk(g, 1.6);
  g.stroke();

  // far leg
  drawLimb(
    g,
    [
      [634, 92],
      [610 + ox * 0.3, 88],
      [608, 112],
    ],
    11,
    "#26334a",
  );
  g.beginPath();
  g.moveTo(598, 119);
  g.quadraticCurveTo(598, 110, 606, 109);
  g.lineTo(612, 109);
  g.lineTo(613, 119);
  g.closePath();
  fillAndOutline(g, "#5b3f28", 2.2);
  // near leg
  drawLimb(
    g,
    [
      [632, 94],
      [602 + ox * 0.3, 89],
      [598, 112],
    ],
    13,
    PANTS,
  );
  g.strokeStyle = "rgba(255,255,255,0.15)";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(626, 90);
  g.lineTo(606, 86);
  g.stroke();
  // boot
  g.beginPath();
  g.moveTo(585, 119);
  g.quadraticCurveTo(584, 109, 594, 108);
  g.lineTo(604, 108);
  g.lineTo(606, 119);
  g.closePath();
  fillAndOutline(g, "#6b4a2e");
  g.fillStyle = "#3b2a1c";
  g.fillRect(585, 116.5, 21, 2.5);
  g.fillStyle = "#e9f0f3";
  g.fillRect(593, 106, 12, 3.5);

  // jacket
  g.save();
  g.translate(ox, oy);
  const jp = function () {
    g.beginPath();
    g.moveTo(617, 64);
    g.bezierCurveTo(607, 70, 605, 86, 612, 97);
    g.quadraticCurveTo(630, 102, 648, 96);
    g.bezierCurveTo(653, 84, 651, 70, 641, 63);
    g.quadraticCurveTo(629, 59, 617, 64);
    g.closePath();
  };
  jp();
  g.fillStyle = JACKET;
  g.fill();
  g.save();
  jp();
  g.clip();
  g.fillStyle = JACKET_SH;
  g.beginPath();
  g.ellipse(650, 82, 12, 26, 0, 0, TAU);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.18)";
  g.beginPath();
  g.ellipse(616, 74, 4, 12, 0.1, 0, TAU);
  g.fill();
  // quilting
  g.strokeStyle = "rgba(20,32,43,0.45)";
  g.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(604, 74 + i * 8);
    g.quadraticCurveTo(630, 78 + i * 8, 656, 74 + i * 8);
    g.stroke();
  }
  // zipper
  g.strokeStyle = "rgba(20,32,43,0.6)";
  g.beginPath();
  g.moveTo(619, 66);
  g.quadraticCurveTo(613, 82, 616, 99);
  g.stroke();
  g.restore();
  jp();
  setInk(g);
  g.stroke();

  // scarf tail
  const sw = Math.sin(t * 2.6) * 1.5;
  g.translate(0, 4);
  g.beginPath();
  g.moveTo(634, 58);
  g.quadraticCurveTo(642 + sw, 66, 640 + sw, 78);
  g.lineTo(647 + sw, 76);
  g.quadraticCurveTo(648 + sw, 64, 640, 56);
  g.closePath();
  fillAndOutline(g, SCARF);
  g.fillStyle = SCARF_SH;
  g.fillRect(639 + sw, 69, 7, 2.5);
  g.strokeStyle = SCARF;
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(641 + sw, 78);
  g.lineTo(640.5 + sw, 81);
  g.moveTo(644 + sw, 77.5);
  g.lineTo(644 + sw, 80.5);
  g.stroke();
  g.restore();

  // head
  let hx = 624 + ox;
  const hy = 42 + oy;
  let tilt = 0;
  if (mood === "sad") {
    hx -= 1;
    tilt = -0.1;
  }
  if (mood === "cheer") tilt = 0.08;
  g.save();
  g.translate(hx, hy + 14);
  g.rotate(tilt);
  g.scale(1.1, 1.1);
  g.translate(0, -14);
  drawHead(g, t, mood, blink);
  g.restore();
  // sweat drop
  if (mood === "sad") {
    const dy = ((t * 0.8) % 1) * 6;
    g.beginPath();
    g.moveTo(hx + 19, hy - 8 + dy);
    g.quadraticCurveTo(hx + 23, hy - 2 + dy, hx + 19, hy + dy);
    g.quadraticCurveTo(hx + 15, hy - 2 + dy, hx + 19, hy - 8 + dy);
    fillAndOutline(g, "#bfe6f7", 1.6);
  }

  // scarf wrap
  g.save();
  g.translate(ox, oy + 4);
  g.beginPath();
  g.moveTo(610, 52);
  g.quadraticCurveTo(625, 59, 641, 51);
  g.quadraticCurveTo(645, 56, 641, 61);
  g.quadraticCurveTo(625, 67, 611, 61);
  g.quadraticCurveTo(607, 56, 610, 52);
  g.closePath();
  fillAndOutline(g, SCARF);
  g.strokeStyle = SCARF_SH;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(618, 56.5);
  g.lineTo(617, 63.5);
  g.moveTo(628, 57);
  g.lineTo(628, 64.5);
  g.moveTo(637, 54.5);
  g.lineTo(638, 62.5);
  g.stroke();
  g.restore();

  // arms + rod
  const sA = [620 + ox, 69 + oy];
  let sB = [637 + ox, 69 + oy];
  if (mood === "cheer") sB = [641 + ox, 68 + oy];
  const hA = rodPoint(0.32, bend);
  const hB = rodPoint(0.07, bend);
  let cr = null;
  if (mood === "cheer") {
    const wav = Math.sin(t * 10) * 3;
    drawLimb(g, [sB, [653 + ox, 50 + oy], [656 + ox + wav, 27 + oy]], 10, JACKET);
  }
  drawLimb(g, [sA, [604, 82], [hA[0] + 2, hA[1] + 1]], 10, JACKET);
  if (mood !== "cheer") {
    if (mood === "reel") {
      drawRod(g, bend);
      cr = drawReel(g, t * 14);
      drawLimb(g, [sB, [644 + ox, 84], [cr[0] + 2, cr[1] + 2]], 10, JACKET);
    } else if (mood === "sad") {
      drawLimb(g, [sB, [642 + ox, 82 + oy * 0.5], [612, 92]], 10, JACKET);
    } else {
      drawLimb(g, [sB, [643 + ox, 84], [hB[0] + 2, hB[1] + 2]], 10, JACKET);
    }
  }
  if (mood !== "reel") {
    drawRod(g, bend);
    drawReel(g, 1.2);
  }
  drawMitten(g, hA[0], hA[1] + 1, -0.4);
  if (mood === "cheer") {
    drawMitten(g, 656 + ox + Math.sin(t * 10) * 3, 23 + oy, -1.3);
  } else if (mood === "reel") {
    drawMitten(g, cr[0] + 1, cr[1] + 1, 0.2);
  } else if (mood === "sad") {
    drawMitten(g, 611, 93, 0.3);
  } else {
    drawMitten(g, hB[0], hB[1] + 1, -0.4);
  }
}

function drawHead(g, t, mood, blink) {
  // hair back
  g.beginPath();
  g.moveTo(4, -10);
  g.bezierCurveTo(18, -8, 19, 8, 12, 14);
  g.lineTo(6, 6);
  g.closePath();
  fillAndOutline(g, HAIR);
  // head
  ellipse(g, 0, 0, 15.5, 16.5);
  g.fillStyle = SKIN;
  g.fill();
  g.save();
  ellipse(g, 0, 0, 15.5, 16.5);
  g.clip();
  g.fillStyle = SKIN_SH;
  ellipse(g, 12, 6, 8, 14);
  g.fill();
  g.fillStyle = HAIR;
  g.beginPath();
  g.moveTo(4, -10);
  g.bezierCurveTo(16, -8, 18, 4, 16, 10);
  g.lineTo(9, 6);
  g.quadraticCurveTo(8, -2, 2, -6);
  g.closePath();
  g.fill();
  g.restore();
  ellipse(g, 0, 0, 15.5, 16.5);
  setInk(g);
  g.stroke();
  // ear
  ellipse(g, 11, 3, 3.6, 4.4);
  fillAndOutline(g, SKIN, 2);
  g.beginPath();
  g.arc(11.3, 3, 1.6, -1.2, 1.4);
  g.strokeStyle = SKIN_SH;
  g.lineWidth = 1.2;
  g.stroke();
  // sideburn
  g.fillStyle = HAIR;
  g.beginPath();
  g.moveTo(5, -6);
  g.lineTo(9, -6);
  g.lineTo(8, 1);
  g.closePath();
  g.fill();

  // cheek blush
  ellipse(g, -2, 9, 3.6, 2.2);
  g.fillStyle = "rgba(232,120,110,0.4)";
  g.fill();
  // nose
  g.beginPath();
  g.moveTo(-9, 2);
  g.quadraticCurveTo(-15, 6, -10, 8.5);
  g.strokeStyle = SKIN_SH;
  g.lineWidth = 2;
  g.lineCap = "round";
  g.stroke();

  // mouth
  setInk(g, 2);
  g.beginPath();
  if (mood === "cheer") {
    g.moveTo(-12, 10);
    g.quadraticCurveTo(-5.5, 20, 1, 10.5);
    g.closePath();
    g.fillStyle = "#7a2b2b";
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = "#ffffff";
    g.fillRect(-13, 9, 16, 3);
    g.fillStyle = "#e7787a";
    ellipse(g, -5.5, 17, 4, 2.6);
    g.fill();
    g.restore();
    g.stroke();
  } else if (mood === "sad") {
    g.moveTo(-10.5, 13.5);
    g.quadraticCurveTo(-5.5, 9.5, -0.5, 13);
    g.stroke();
  } else if (mood === "reel") {
    g.moveTo(-10, 12.5);
    g.lineTo(-1.5, 12);
    g.stroke();
    g.beginPath();
    g.moveTo(-2, 10.5);
    g.lineTo(-0.5, 13.5);
    g.lineWidth = 1.5;
    g.stroke();
  } else {
    g.moveTo(-10.5, 11);
    g.quadraticCurveTo(-5.5, 15.5, -0.5, 11);
    g.stroke();
  }

  // eyes
  const px = mood === "sad" ? -1 : -1.2;
  const py = mood === "sad" ? 1.6 : 1;
  if (blink && mood !== "cheer") {
    setInk(g, 1.8);
    g.beginPath();
    g.moveTo(-15, 4);
    g.lineTo(-10, 4);
    g.moveTo(-2.5, 4);
    g.lineTo(3, 4);
    g.stroke();
  } else if (mood === "cheer") {
    setInk(g, 1.8);
    g.beginPath();
    g.moveTo(-15, 4.5);
    g.quadraticCurveTo(-12.5, 1, -10, 4.5);
    g.moveTo(-2.5, 4.5);
    g.quadraticCurveTo(0.2, 1, 3, 4.5);
    g.stroke();
  } else {
    g.fillStyle = INK;
    ellipse(g, -12.5 + px, 3.2 + py, 1.9, 2.2);
    g.fill();
    ellipse(g, 0.2 + px, 3.2 + py, 2, 2.3);
    g.fill();
    g.fillStyle = "#ffffff";
    g.fillRect(-12.6 + px, 2 + py, 0.9, 0.9);
    g.fillRect(0.2 + px, 2 + py, 0.9, 0.9);
  }

  // glasses
  g.fillStyle = "rgba(210,236,250,0.28)";
  ellipse(g, -12.5, 3.5, 5.4, 5.6);
  g.fill();
  ellipse(g, 0.5, 3.5, 6.2, 6.4);
  g.fill();
  setInk(g, 2.6);
  ellipse(g, -12.5, 3.5, 5.4, 5.6);
  g.stroke();
  ellipse(g, 0.5, 3.5, 6.2, 6.4);
  g.stroke();
  g.beginPath();
  g.moveTo(-7.2, 2.6);
  g.quadraticCurveTo(-6.3, 1.4, -5.6, 2.6);
  g.stroke();
  g.beginPath();
  g.moveTo(6.6, 2.4);
  g.lineTo(10.5, 1.6);
  g.lineWidth = 2;
  g.stroke();
  // glint
  g.strokeStyle = "#ffffff";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(1.8, -0.6);
  g.lineTo(4.2, 1.8);
  g.moveTo(-11.4, -0.2);
  g.lineTo(-9.6, 1.6);
  g.stroke();

  // brows
  setInk(g, 2);
  g.beginPath();
  if (mood === "sad") {
    g.moveTo(-15.5, -2);
    g.lineTo(-10.5, -4);
    g.moveTo(-2.5, -4.5);
    g.lineTo(3.5, -2.5);
  } else if (mood === "reel") {
    g.moveTo(-15.5, -4);
    g.lineTo(-10, -2);
    g.moveTo(-3, -2.2);
    g.lineTo(3.5, -4.2);
  } else if (mood === "cheer") {
    g.moveTo(-15.5, -5);
    g.quadraticCurveTo(-13, -7, -10, -5.5);
    g.moveTo(-3, -5.8);
    g.quadraticCurveTo(0.5, -7.5, 3.5, -5.5);
  } else {
    g.moveTo(-15.5, -3.6);
    g.quadraticCurveTo(-13, -4.8, -10, -3.6);
    g.moveTo(-3, -4);
    g.quadraticCurveTo(0.5, -5.2, 3.5, -3.8);
  }
  g.stroke();

  // beanie
  const bp = function () {
    g.beginPath();
    g.moveTo(-17, -8);
    g.bezierCurveTo(-18, -31, 16, -33, 17.5, -10);
    g.closePath();
  };
  bp();
  g.fillStyle = BEANIE;
  g.fill();
  g.save();
  bp();
  g.clip();
  g.fillStyle = BEANIE_SH;
  ellipse(g, 14, -14, 8, 14);
  g.fill();
  g.fillStyle = SCARF;
  g.fillRect(-20, -20.5, 40, 3.5);
  g.strokeStyle = "rgba(20,32,43,0.25)";
  g.lineWidth = 1;
  for (let k = -14; k < 16; k += 4.5) {
    g.beginPath();
    g.moveTo(k, -8);
    g.lineTo(k * 0.7, -28);
    g.stroke();
  }
  g.restore();
  bp();
  setInk(g);
  g.stroke();
  // cuff
  g.beginPath();
  g.moveTo(-18.5, -12.5);
  g.quadraticCurveTo(0, -17.5, 18.5, -13.5);
  g.lineTo(18.5, -7);
  g.quadraticCurveTo(0, -11, -18.5, -6);
  g.closePath();
  fillAndOutline(g, BEANIE_SH);
  g.strokeStyle = "rgba(255,255,255,0.22)";
  g.lineWidth = 1.2;
  for (let k = -15; k < 17; k += 4) {
    g.beginPath();
    g.moveTo(k, -14);
    g.lineTo(k, -8);
    g.stroke();
  }
  // pompom
  ellipse(g, 1, -27.5, 5.3, 5);
  fillAndOutline(g, "#f6ecd2", 2.2);
  g.strokeStyle = "rgba(196,170,120,0.8)";
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-1.5, -28.5);
  g.lineTo(0.5, -25.5);
  g.moveTo(2, -30);
  g.lineTo(3.5, -27.5);
  g.stroke();
}
