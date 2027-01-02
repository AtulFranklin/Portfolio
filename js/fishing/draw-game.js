// draws one frame of the fishing game
import { drawBoy } from "./art/boy.js";
import { GAME_FONT, H, HOLE, ICE_Y, INK, ROD_TIP, TAU, W, clamp } from "./art/canvas.js";
import { drawPopText, drawSnap, drawSplash, drawWormIcon, drawZap } from "./art/effects.js";
import { drawFish } from "./art/fish.js";
import { drawHazard } from "./art/hazards.js";
import { drawCrate, drawHook, drawLine, drawWormCan } from "./art/props.js";
import { drawBackground, drawSurface } from "./art/water.js";
import { mix } from "./rules.js";

// every part restores the canvas after itself
function isolated(g, draw) {
  g.save();
  draw();
  g.restore();
}

function clipTo(g, x, y, width, height) {
  g.beginPath();
  g.rect(x, y, width, height);
  g.clip();
}

// view = { width, height, pixelRatio, scale, left, top }, where the game sits on the canvas
export function drawGame(g, game, view) {
  g.setTransform(view.pixelRatio, 0, 0, view.pixelRatio, 0, 0);
  g.clearRect(0, 0, view.width, view.height);
  drawBars(g, view);

  const shake = game.shakeTimer > 0 ? game.shakeSize : 0;
  const shakeX = shake && (Math.random() - 0.5) * 2 * shake;
  const shakeY = shake && (Math.random() - 0.5) * 2 * shake;
  g.translate(view.left + shakeX * view.scale, view.top + shakeY * view.scale);
  g.scale(view.scale, view.scale);

  isolated(g, () => {
    clipTo(g, 0, 0, W, H);
    isolated(g, () => drawBackground(g, game.time));
    isolated(g, () => drawUnderwater(g, game));
    isolated(g, () => drawLine(g, ROD_TIP.x, ROD_TIP.y, HOLE.x, HOLE.y, 0));
    isolated(g, () => drawSurface(g, game.time));
    isolated(g, () => drawCrate(g, game.caught - fishInAir(game)));
    isolated(g, () => drawWormCan(g, game.time));
    isolated(g, () => drawBoy(g, game.time, boyMood(game)));
    game.effects.forEach((effect) => isolated(g, () => drawEffect(g, effect, game.time)));
    game.warnings.forEach((warning) => isolated(g, () => drawWarning(g, warning, game.time)));
    isolated(g, () => drawScore(g, game));
  });
}

// sky and water color beside the game when the window has another shape
function drawBars(g, { width, height, scale, left, top }) {
  if (left < 0.5 && top < 0.5) return;
  const waterLine = clamp((top + ICE_Y * scale) / height, 0, 1);
  const seabed = clamp((top + H * scale) / height, waterLine, 1);
  const gradient = g.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#dfe9f1");
  gradient.addColorStop(waterLine, "#dfe9f1");
  gradient.addColorStop(waterLine, "#6fb3d6");
  gradient.addColorStop(seabed, "#1f4e79");
  gradient.addColorStop(1, "#1f4e79");
  g.fillStyle = gradient;
  g.fillRect(0, 0, width, height);
}

function drawUnderwater(g, game) {
  const { hook, hooked, time } = game;
  clipTo(g, 0, ICE_Y, W, H - ICE_Y);
  for (const { kind, x, y, dir, phase } of game.fish) {
    isolated(g, () => drawFish(g, kind, x, y, dir, time + phase, false));
  }
  for (const { kind, x, y, dir, phase } of game.hazards) {
    const draw = kind === "swordfish" ? drawFish : drawHazard;
    isolated(g, () => draw(g, kind, x, y, dir, time + phase, false));
  }

  let slack = hooked ? 0 : 0.06;
  if (game.cutTimer > 0) slack = 1;
  isolated(g, () => drawLine(g, HOLE.x, HOLE.y, hook.x, hook.y, slack));
  if (hooked) isolated(g, () => drawFish(g, hooked.kind, hook.x, hook.y, hooked.dir, time, true));
  isolated(g, () => drawHook(g, hook.x, hook.y, hook.baited, time));
}

// landed fish count once they reach the crate
const fishInAir = (game) => game.effects.filter((effect) => effect.type === "fly").length;

function boyMood({ phase, reason, cheerTimer, hooked }) {
  if (phase === "over") return "sad";
  if (phase === "dying") return reason === "worms" && cheerTimer > 0 ? "cheer" : "sad";
  if (cheerTimer > 0) return "cheer";
  return hooked ? "reel" : "idle";
}

/* ---- effects ---- */

function drawEffect(g, effect, time) {
  const { type, x, y } = effect;
  const progress = clamp(effect.age / effect.duration, 0, 1);
  if (type === "splash") drawSplash(g, x, y, progress);
  else if (type === "zap") drawZap(g, x, y, progress);
  else if (type === "snap") drawSnap(g, x, y, progress);
  else if (type === "text") drawPopText(g, effect.text, x, y, progress);
  else if (type === "fly") drawFlyingFish(g, effect, progress, time);
  else if (type === "bubbles") drawBiteBubbles(g, x, y, progress);
}

// arc from the hole into the crate
function drawFlyingFish(g, { kind, dir, x, y }, progress, time) {
  const size = 1 - progress * 0.45;
  clipTo(g, 0, 0, W, ICE_Y);
  g.translate(mix(x, 150, progress ** 2.2), mix(y, 96, progress) - Math.sin(Math.PI * progress) * 120);
  g.scale(size, size);
  drawFish(g, kind, 0, 0, dir, time, true);
}

function drawBiteBubbles(g, x, y, progress) {
  g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - progress)})`;
  g.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    g.beginPath();
    g.arc(x + Math.sin(i * 2.3) * (6 + progress * 16), y - progress * (20 + i * 5), 2 + (i % 3), 0, TAU);
    g.stroke();
  }
}

// dark glow and a blinking ! at the side something fast comes from
function drawWarning(g, { dir, y, timer }, time) {
  const edge = dir > 0 ? 0 : W;
  const signX = dir > 0 ? 26 : W - 26;
  const progress = 1 - timer / 0.6;
  const pulse = 0.5 + 0.5 * Math.sin(time * 22);

  const glow = g.createRadialGradient(edge, y, 4, edge, y, 110);
  glow.addColorStop(0, `rgba(10,24,40,${0.5 * progress + 0.15})`);
  glow.addColorStop(1, "rgba(10,24,40,0)");
  g.fillStyle = glow;
  g.beginPath();
  g.ellipse(edge, y, 110, 42, 0, 0, TAU);
  g.fill();

  g.fillStyle = "#e8c35c";
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(signX, y, 14 + pulse * 2, 0, TAU);
  g.fill();
  g.stroke();

  g.fillStyle = INK;
  g.font = `26px ${GAME_FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("!", signX, y + 1);
}

/* ---- score box ---- */

function drawScore(g, { worms, score }) {
  const wormText = `x ${worms}`;
  const scoreText = `Score ${score}`;
  g.font = `26px ${GAME_FONT}`;
  const wormWidth = g.measureText(wormText).width;
  const scoreWidth = g.measureText(scoreText).width;
  const dividerX = 50 + wormWidth + 9;

  g.fillStyle = "rgba(244,248,251,.92)";
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(12, 10, 44 + wormWidth + 18 + scoreWidth + 12, 34, 5);
  g.fill();
  g.stroke();
  isolated(g, () => drawWormIcon(g, 32, 27, 1));

  g.textBaseline = "middle";
  g.textAlign = "left";
  g.fillStyle = INK;
  g.fillText(wormText, 50, 28);
  g.fillStyle = "#b9cfdd";
  g.fillRect(dividerX, 17, 2, 20);
  g.fillStyle = INK;
  g.fillText(scoreText, dividerX + 9, 28);
}
