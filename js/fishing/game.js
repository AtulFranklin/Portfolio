// fishing game rules, no drawing and no input here
import { H, HOLE, ICE_Y, MOUTH, SIZE, W, clamp } from "./art/canvas.js";
import { playSound, setAmbience, setReelSpeed } from "./sounds.js";
import {
  DRAG,
  FIRST_HAZARD,
  HAZARDS,
  HOOK_BOTTOM,
  HOOK_SIDE,
  HOOK_TOP,
  MAX_WORMS,
  POINTS,
  SPEED,
  TUNA_CHANCE,
  WOBBLE,
  hazardGap,
  inEllipse,
  isCutter,
  isDrifter,
  mix,
  random,
  segmentDistance,
  segmentHitsEllipse,
} from "./rules.js";
import { prefersReducedMotion } from "../utils.js";

const randomDirection = () => (Math.random() < 0.5 ? 1 : -1);
const startX = (kind, dir) => (dir > 0 ? -SIZE[kind].w / 2 - 10 : W + SIZE[kind].w / 2 + 10);

export class Game {
  constructor({ best, onBest }) {
    this.best = best;
    this.onBest = onBest;

    this.phase = "ready"; // ready, play, dying, over
    this.time = 0;
    this.pointer = null;
    this.keys = {};
    this.fish = [];
    this.hazards = [];
    this.warnings = []; // shark or swordfish about to enter
    this.effects = [];
    this.hook = { x: HOLE.x, y: ICE_Y + 110, targetX: 0, targetY: ICE_Y + 110, baited: true };
    this.nextFish = 0.4;
    this.nextHazard = {};
    this.resetRound();

    this.spawnFish(true);
    this.spawnFish(true);
  }

  resetRound() {
    this.elapsed = 0;
    this.score = 0;
    this.worms = MAX_WORMS;
    this.caught = 0;
    this.reason = null; // what ended the game
    this.newBest = false;
    this.hooked = null;
    this.hook.baited = true;
    this.hazards.length = 0;
    this.warnings.length = 0;
    this.effects.length = 0;
    this.rebaitTimer = 0;
    this.cutTimer = 0;
    this.cheerTimer = 0;
    this.dieTimer = 0;
    this.shakeTimer = 0;
    this.shakeSize = 0;
  }

  start() {
    this.resetRound();
    this.phase = "play";
    this.keys = {};
    this.fish.forEach((fish) => (fish.freed = false));
    this.hook.targetY = clamp(this.pointer ? this.pointer.y : this.hook.y, HOOK_TOP, HOOK_BOTTOM);
    this.hook.targetX = this.pointer ? this.pointerSide() : 0;
    for (const kind of HAZARDS) this.nextHazard[kind] = random(...FIRST_HAZARD[kind]);
    playSound("start");
    setAmbience(true);
  }

  // 0 at the start, 1 after a while or many fish
  get difficulty() {
    return clamp(this.elapsed / 100 + this.caught / 40, 0, 1);
  }

  get canBite() {
    return this.phase === "play" && this.hook.baited && !this.hooked && this.cutTimer <= 0 && this.rebaitTimer <= 0;
  }

  /* ---- one step ---- */

  update(dt) {
    const hookBefore = this.hook.y;
    const slowed = this.phase === "dying" ? dt * 0.35 : dt;
    this.time += dt;
    if (this.phase === "play") this.elapsed += dt;
    this.runTimers(dt);

    this.moveHook(dt);
    this.spawn(dt, slowed);
    this.moveFish(slowed);
    this.moveHazards(slowed);
    this.moveWarnings(dt);

    if (this.phase === "play" && this.hooked && this.hook.y <= ICE_Y + 16) this.landFish();
    if (this.phase === "play") this.checkHazards();
    this.updateReel(hookBefore, dt);

    this.effects.forEach((effect) => (effect.age += dt));
    this.effects = this.effects.filter((effect) => effect.age < effect.duration);

    if (this.phase === "dying") {
      this.dieTimer -= dt;
      if (this.dieTimer <= 0) this.finish();
    }
  }

  runTimers(dt) {
    this.cheerTimer = Math.max(0, this.cheerTimer - dt);
    this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    for (const timer of ["rebaitTimer", "cutTimer"]) {
      if (this[timer] <= 0) continue;
      this[timer] -= dt;
      if (this[timer] <= 0) this.rebait();
    }
  }

  rebait() {
    if (this.phase !== "play" || this.worms <= 0) return;
    if (!this.hook.baited) playSound("rebait");
    this.hook.baited = true;
  }

  // reel sound follows how fast a fish is pulled up
  updateReel(hookBefore, dt) {
    const pulled = hookBefore - this.hook.y;
    const reeling = this.phase === "play" && this.hooked && pulled > 0;
    setReelSpeed(reeling ? clamp(pulled / dt / 420, 0.1, 1) : 0);
  }

  addEffect(type, x, y, duration, extra) {
    this.effects.push({ type, x, y, duration, age: 0, ...extra });
  }

  shake(size, seconds) {
    if (prefersReducedMotion()) return;
    this.shakeSize = size;
    this.shakeTimer = seconds;
  }

  /* ---- hook ---- */

  pointerSide() {
    return clamp((this.pointer.x - HOLE.x) * 0.3, -HOOK_SIDE, HOOK_SIDE);
  }

  setPointer(point) {
    this.pointer = point;
    if (this.phase !== "play") return;
    this.hook.targetY = clamp(point.y, HOOK_TOP, HOOK_BOTTOM);
    this.hook.targetX = this.pointerSide();
  }

  moveHook(dt) {
    const { hook, keys } = this;
    let targetX = hook.x;
    let targetY = hook.y + Math.sin(this.time * 1.3) * 0.3;

    if (this.phase === "play") {
      const down = Number(Boolean(keys.down)) - Number(Boolean(keys.up));
      const right = Number(Boolean(keys.right)) - Number(Boolean(keys.left));
      hook.targetY = clamp(hook.targetY + down * 380 * dt, HOOK_TOP, HOOK_BOTTOM);
      hook.targetX = clamp(hook.targetX + right * 180 * dt, -HOOK_SIDE, HOOK_SIDE);
      targetX = HOLE.x + hook.targetX;
      targetY = hook.targetY;
    } else if (this.phase === "ready") {
      targetX = HOLE.x;
      targetY = ICE_Y + 110 + Math.sin(this.time * 0.9) * 8;
    }

    // line was cut, a new hook waits at the top
    if (this.cutTimer > 0) {
      hook.y = HOOK_TOP;
      hook.x = mix(hook.x, HOLE.x, Math.min(1, dt * 10));
      return;
    }
    const maxStep = 600 * dt * (this.hooked ? DRAG[this.hooked.kind] : 1);
    const step = (targetY - hook.y) * Math.min(1, dt * 14);
    hook.y = clamp(hook.y + clamp(step, -maxStep, maxStep), HOOK_TOP, HOOK_BOTTOM);
    hook.x += (targetX - hook.x) * Math.min(1, dt * 9);
  }

  /* ---- spawning ---- */

  spawn(dt, slowed) {
    this.nextFish -= slowed;
    if (this.nextFish <= 0) {
      this.nextFish = random(1.4, 2.6);
      if (this.fish.length < 3) this.spawnFish(false);
    }
    if (this.phase !== "play") return;
    for (const kind of HAZARDS) {
      this.nextHazard[kind] -= dt;
      if (this.nextHazard[kind] > 0 || this.elapsed < 5) continue;
      const spawned = this.hasRoomFor(kind) && this.spawnHazard(kind);
      this.nextHazard[kind] = spawned ? hazardGap(kind, this.difficulty) : random(0.6, 1.1);
    }
  }

  addFish(kind, x, y, dir, speed = random(...SPEED[kind])) {
    const fish = { kind, x, y, baseY: y, dir, speed, phase: random(0, 6.28), freed: false };
    this.fish.push(fish);
    return fish;
  }

  spawnFish(onScreen) {
    const kind = Math.random() < TUNA_CHANCE ? "tuna" : "grouper";
    const dir = randomDirection();
    const x = onScreen ? random(80, W - 80) : startX(kind, dir);
    this.addFish(kind, x, random(ICE_Y + 50, H - 30), dir);
  }

  hasRoomFor(kind) {
    const extra = Math.floor(this.difficulty * 1.99);
    if (isDrifter(kind)) return this.hazards.filter((hazard) => hazard.kind === kind).length < 3 + extra;
    const fast = this.hazards.filter((hazard) => !isDrifter(hazard.kind)).length;
    return fast + this.warnings.length < 2 + extra;
  }

  // faster ones get likelier as the game goes on
  hazardSpeed(kind) {
    return mix(...SPEED[kind], Math.random() * 0.75 + this.difficulty * 0.25);
  }

  spawnHazard(kind) {
    return isCutter(kind) ? this.warnOf(kind) : this.spawnSwimmer(kind);
  }

  // picks a free lane, false if the water is too full
  spawnSwimmer(kind) {
    const dir = randomDirection();
    const highest = ICE_Y + (kind === "jelly" ? 92 : 60);
    const others = this.hazards.filter((hazard) => !isCutter(hazard.kind));
    for (let attempt = 0; attempt < 8; attempt++) {
      const y = random(highest, H - 40);
      if (others.some((other) => Math.abs(other.baseY - y) < 38)) continue;
      this.addHazard(kind, startX(kind, dir), y, dir, this.hazardSpeed(kind));
      return true;
    }
    return false;
  }

  // shark and swordfish show a warning first, one of each at a time
  warnOf(kind) {
    if ([...this.warnings, ...this.hazards].some((other) => other.kind === kind)) return false;
    const dir = randomDirection();
    this.warnings.push({ kind, dir, y: random(ICE_Y + 60, H - 50), timer: 0.6, speed: this.hazardSpeed(kind) });
    playSound("warn");
    return true;
  }

  addHazard(kind, x, y, dir, speed) {
    this.hazards.push({ kind, x, y, baseY: y, dir, speed, phase: random(0, 6.28), cut: false });
  }

  /* ---- moving ---- */

  isGone({ kind, x, dir }) {
    const tail = x - (dir * SIZE[kind].w) / 2;
    return dir > 0 ? tail > W + 40 : tail < -40;
  }

  moveFish(dt) {
    const { hook, canBite: isLured } = this;
    for (const fish of [...this.fish].reverse()) {
      const mouthX = fish.x + fish.dir * MOUTH[fish.kind];
      const mouthY = fish.y;
      // the worm pulls fish a little toward its depth
      const ahead = (hook.x - fish.x) * fish.dir;
      const depth = hook.y - fish.baseY;
      if (isLured && !fish.freed && ahead > 0 && ahead < 170 && Math.abs(depth) < 55) {
        fish.baseY += clamp(depth, -26 * dt, 26 * dt);
      }
      fish.x += fish.dir * fish.speed * dt;
      fish.y = fish.baseY + Math.sin(this.time * 1.7 + fish.phase) * 4;

      if (this.isGone(fish)) {
        this.fish.splice(this.fish.indexOf(fish), 1);
        continue;
      }
      const newMouthX = fish.x + fish.dir * MOUTH[fish.kind];
      const distance = segmentDistance(mouthX, mouthY, newMouthX, fish.y, hook.x, hook.y);
      if (this.canBite && !fish.freed && distance <= 18) this.bite(fish);
    }
  }

  moveHazards(dt) {
    for (const hazard of this.hazards) {
      const [speed, height] = WOBBLE[hazard.kind];
      hazard.x += hazard.dir * hazard.speed * dt;
      hazard.y = hazard.baseY + Math.sin(this.time * speed + hazard.phase) * height;
    }
    this.hazards = this.hazards.filter((hazard) => !this.isGone(hazard));
  }

  moveWarnings(dt) {
    this.warnings.forEach((warning) => (warning.timer -= dt));
    const due = this.warnings.filter((warning) => warning.timer <= 0);
    this.warnings = this.warnings.filter((warning) => warning.timer > 0);
    for (const { kind, dir, y, speed } of due) {
      const half = SIZE[kind].w / 2 - 6;
      this.addHazard(kind, dir > 0 ? -half : W + half, y, dir, speed);
    }
  }

  /* ---- catching ---- */

  bite(fish) {
    this.fish.splice(this.fish.indexOf(fish), 1);
    this.hooked = { kind: fish.kind, dir: fish.dir };
    playSound("bite");
    if (!prefersReducedMotion()) this.addEffect("bubbles", this.hook.x, this.hook.y, 0.6);
  }

  landFish() {
    const { kind, dir } = this.hooked;
    this.score += POINTS[kind];
    this.caught++;
    this.useWorm();
    this.addEffect("fly", this.hook.x, this.hook.y, 0.7, { kind, dir });
    this.addEffect("splash", HOLE.x, HOLE.y, 0.6);
    this.addEffect("text", HOLE.x, HOLE.y - 26, 0.9, { text: `+${POINTS[kind]}` });
    this.hooked = null;
    this.hook.baited = false;
    this.rebaitTimer = 0.4;
    this.cheerTimer = 0.8;
    playSound("land", kind);
    if (this.worms === 0) this.die("worms", 0.8);
  }

  useWorm() {
    this.worms = Math.max(0, this.worms - 1);
  }

  /* ---- hazards ---- */

  checkHazards() {
    for (const hazard of this.hazards) {
      if (this.cutTimer > 0 || this.phase !== "play") return;
      if (isCutter(hazard.kind)) {
        if (!hazard.cut && this.touchesLine(hazard)) this.cutLine(hazard);
      } else if (this.touchesHook(hazard)) {
        this.hitBy(hazard);
      }
    }
  }

  // body of a hazard as an ellipse, smaller than the drawing
  body({ kind, x, y }, widthShare, heightShare, grow = 0) {
    return { x, y, rx: (SIZE[kind].w / 2) * widthShare + grow, ry: (SIZE[kind].h / 2) * heightShare + grow };
  }

  // hook, or the fish hanging on it
  touchesHook(hazard) {
    const { hook, hooked } = this;
    if (inEllipse(hook.x, hook.y, this.body(hazard, 0.8, 0.8, 9))) return true;
    if (!hooked) return false;

    const body = this.body(hazard, 0.8, 0.8);
    const fishY = hook.y + MOUTH[hooked.kind];
    if (inEllipse(hook.x, fishY, body)) return true;
    // points around the hanging fish, it hangs upright so width and height swap
    const rx = (SIZE[hooked.kind].h / 2) * 0.7;
    const ry = (SIZE[hooked.kind].w / 2) * 0.7;
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
      if (inEllipse(hook.x + Math.cos(angle) * rx, fishY + Math.sin(angle) * ry, body)) return true;
    }
    return false;
  }

  touchesLine(hazard) {
    const { hook } = this;
    if (inEllipse(hook.x, hook.y, this.body(hazard, 0.85, 0.75, 9))) return true;
    return segmentHitsEllipse(HOLE.x, HOLE.y, hook.x, hook.y, this.body(hazard, 0.85, 0.75));
  }

  cutLine(hazard) {
    const { hook } = this;
    const cutY = clamp(hazard.y, HOLE.y, hook.y);
    const cutX = mix(HOLE.x, hook.x, (cutY - HOLE.y) / (hook.y - HOLE.y));
    hazard.cut = true;
    playSound("cut");
    this.addEffect("snap", cutX, cutY, 0.6);
    this.addEffect("text", HOLE.x, HOLE.y - 26, 0.9, { text: "-1" });
    this.useWorm();
    if (this.hooked) this.freeFish(hazard.dir);
    hook.baited = false;
    hook.y = HOOK_TOP;
    this.cutTimer = 0.8;
    this.rebaitTimer = 0;
    this.shake(3, 0.25);
    if (this.worms === 0) this.die("worms", 0.9);
  }

  // swims off fast and does not bite again
  freeFish(dir) {
    const { kind } = this.hooked;
    const fish = this.addFish(kind, this.hook.x, this.hook.y + MOUTH[kind] * 0.5, dir, random(...SPEED[kind]) * 1.8);
    fish.freed = true;
    this.hooked = null;
  }

  hitBy({ kind }) {
    const isTrash = kind === "trash";
    this.addEffect(isTrash ? "snap" : "zap", this.hook.x, this.hook.y, 0.9);
    playSound(isTrash ? "clank" : "zap");
    this.shake(6, 0.4);
    this.die(kind, 0.9);
  }

  /* ---- end ---- */

  die(reason, delay) {
    this.phase = "dying";
    this.reason = reason;
    this.dieTimer = delay;
    this.hook.baited = false;
    this.cutTimer = 0;
    this.rebaitTimer = 0;
    this.warnings.length = 0;
  }

  finish() {
    this.phase = "over";
    this.newBest = this.score > this.best;
    if (this.newBest) {
      this.best = this.score;
      this.onBest(this.best);
    }
    playSound(this.newBest ? "best" : "over");
    setAmbience(false);
  }

  // for the window around the game, dying still counts as play
  get summary() {
    const phase = this.phase === "dying" ? "play" : this.phase;
    const isOver = phase === "over";
    return {
      phase,
      score: this.score,
      worms: this.worms,
      caught: this.caught,
      best: this.best,
      reason: isOver ? this.reason : null,
      newBest: isOver && this.newBest,
    };
  }
}
