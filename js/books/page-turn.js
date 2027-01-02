// turning leaves in the reader, and the crossfade for reduced motion
// spread: { pages, board, leftSlot, rightSlot, leftCast, rightCast, leaves }
import { finished } from "../utils.js";
import { copyPage, movePage, toElement, updateScrollHint } from "./pages.js";

const MAX_LEAVES = 4; // leaves in the air for a long jump
const TURN_EASE = "cubic-bezier(.42, .04, .28, 1)";

export function showPage(slot, page) {
  if (slot.firstChild !== page) {
    slot.replaceChildren();
    if (page) movePage(page, slot);
  }
  slot.hidden = !page;
  if (page) updateScrollHint(page);
}

export function showSpread({ pages, leftSlot, rightSlot }, number) {
  showPage(leftSlot, pages.left[number]);
  showPage(rightSlot, pages.right[number]);
}

/* ---- leaves ---- */

// leaf n has right page n on its front and left page n + 1 on its back
function pickLeaves(from, to) {
  const first = Math.min(from, to);
  const count = Math.abs(to - from);
  if (count <= MAX_LEAVES) return Array.from({ length: count }, (_, index) => first + index);
  const gap = (count - 1) / (MAX_LEAVES - 1);
  return Array.from({ length: MAX_LEAVES }, (_, index) => first + Math.round(index * gap));
}

function leafTiming(count, quick) {
  if (count === 1) return { duration: quick ? 440 : 820, stagger: 0 };
  return { duration: quick ? 560 : 680, stagger: Math.round(Math.min(150, 420 / count)) };
}

function addLeaf(spread, number) {
  const leaf = toElement(`
    <div class="bk-leaf">
      <div class="bk-sheet bk-paper bk-side-r"><i class="bk-leaf-shade"></i></div>
      <div class="bk-sheet bk-paper bk-side-l"><i class="bk-leaf-shade"></i></div>
    </div>`);
  spread.leaves.append(leaf);
  movePage(spread.pages.right[number], leaf.firstElementChild);
  movePage(spread.pages.left[number + 1], leaf.lastElementChild);
  return leaf;
}

function animateLeaf(leaf, index, { forward, lift, timing }) {
  const [start, end] = forward ? [0, -180] : [-180, 0];
  const shades = [...leaf.querySelectorAll(".bk-leaf-shade")];
  return [
    leaf.animate(
      [
        { transform: `translateZ(0px) rotateY(${start}deg)` },
        { transform: `translateZ(${lift}px) rotateY(-90deg)`, offset: 0.5 },
        { transform: `translateZ(0px) rotateY(${end}deg)` },
      ],
      timing,
    ),
    // first leaf starts on top and lands at the bottom
    leaf.animate([{ zIndex: 100 - index }, { zIndex: 200 + index }], timing),
    ...shades.map((shade) => shade.animate([{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], timing)),
  ];
}

// shadow shrinks towards the spine, then grows on the other side
function animateCasts(liftSide, landSide, timing) {
  return [
    liftSide.animate(
      [
        { opacity: 0, transform: "scaleX(1)" },
        { opacity: 1, transform: "scaleX(.6)", offset: 0.3 },
        { opacity: 0, transform: "scaleX(.08)", offset: 0.5 },
        { opacity: 0, transform: "scaleX(.08)" },
      ],
      timing,
    ),
    landSide.animate(
      [
        { opacity: 0, transform: "scaleX(.08)" },
        { opacity: 0, transform: "scaleX(.08)", offset: 0.5 },
        { opacity: 1, transform: "scaleX(.6)", offset: 0.7 },
        { opacity: 0, transform: "scaleX(1)" },
      ],
      timing,
    ),
  ];
}

// quick: one of several turns in a row
export async function turnLeaves(spread, from, to, quick) {
  const { pages, board, leftSlot, rightSlot, leftCast, rightCast } = spread;
  const forward = to > from;
  const numbers = pickLeaves(from, to);
  if (!forward) numbers.reverse();

  const { duration, stagger } = leafTiming(numbers.length, quick);
  const lift = Math.round(board.offsetWidth * 0.03);
  const leaves = numbers.map((number) => addLeaf(spread, number));
  // page uncovered by the first leaf
  if (forward) showPage(rightSlot, pages.right[to]);
  else showPage(leftSlot, pages.left[to]);

  const leafAnimations = leaves.flatMap((leaf, index) => {
    const timing = { duration, delay: index * stagger, easing: TURN_EASE, fill: "both" };
    return animateLeaf(leaf, index, { forward, lift, timing });
  });
  const wholeTurn = { duration: duration + stagger * (leaves.length - 1), easing: TURN_EASE, fill: "both" };
  const casts = forward ? [rightCast, leftCast] : [leftCast, rightCast];
  const animations = [...leafAnimations, ...animateCasts(...casts, wholeTurn)];

  await finished(animations);
  showSpread(spread, to);
  for (const animation of animations) animation.cancel();
  spread.leaves.replaceChildren();
}

/* ---- reduced motion ---- */

export async function fadeSpread(spread, to) {
  const { pages, board, leftSlot, rightSlot } = spread;
  const timing = { duration: 240, easing: "ease-out", fill: "both" };
  const slots = [leftSlot, rightSlot];
  const emptySlots = slots.filter((slot) => slot.hidden);

  const snapshot = toElement('<div class="bk-fade"></div>');
  board.insertBefore(snapshot, spread.leftCast);
  for (const slot of slots.filter((slot) => !slot.hidden)) {
    const sheet = slot.cloneNode();
    snapshot.append(sheet);
    copyPage(slot.firstChild, sheet);
  }

  showSpread(spread, to);
  const animations = [snapshot.animate([{ opacity: 1 }, { opacity: 0 }], timing)];
  for (const slot of emptySlots.filter((slot) => !slot.hidden)) {
    animations.push(slot.animate([{ opacity: 0 }, { opacity: 1 }], timing));
  }
  await finished(animations);
  for (const animation of animations) animation.cancel();
  snapshot.remove();
}
