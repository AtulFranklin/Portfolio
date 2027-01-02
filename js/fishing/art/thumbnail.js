// picture for the game picker
import { drawBoy } from "./boy.js";
import { HOLE, ROD_TIP } from "./canvas.js";
import { drawFish } from "./fish.js";
import { drawHook, drawLine, drawWormCan } from "./props.js";
import { drawBackground, drawSurface } from "./water.js";

/* ---- picker thumbnail ---- */
export function drawThumbnail(canvas) {
  if (!canvas || !canvas.getContext) return;
  const g = canvas.getContext("2d");
  const cw = canvas.width;
  const ch = canvas.height;
  const vx = 318;
  const vy = 0;
  const vw = 464;
  const vh = 290;
  const t = 1.35;
  const s = Math.max(cw / vw, ch / vh);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cw, ch);
  g.translate((cw - vw * s) / 2, (ch - vh * s) / 2);
  g.scale(s, s);
  g.translate(-vx, -vy);
  drawBackground(g, t);
  drawFish(g, "tuna", 400, 236, 1, t, false);
  drawFish(g, "grouper", 690, 262, -1, t + 0.5, false);
  drawLine(g, ROD_TIP.x, ROD_TIP.y, HOLE.x, HOLE.y, 0);
  drawLine(g, HOLE.x, HOLE.y, 536, 196, 0.1);
  drawFish(g, "tuna", 536, 196, -1, t, true);
  drawHook(g, 536, 196, false, t);
  drawSurface(g, t);
  drawWormCan(g, t);
  drawBoy(g, 0.6, "reel");
  g.restore();
}
