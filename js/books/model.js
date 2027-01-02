// the 3D book that flies out of the pile, opens, and flies back
import { finished, nextFrame } from "../utils.js";
import { bookTransform, coverTransform, flightPoses, pileStart } from "./geometry.js";
import { bookplateHtml, contentsHtml, copyPage, coverHtml, toElement } from "./pages.js";

const OPEN_MS = 1150;
const CLOSE_MS = 1000;
const FLAT_VIEW = 9000; // almost no perspective, matches the drawn pile
const DIMMED = 0.6; // open book behind the phone cards

export const pileButton = (book) => document.querySelector(`.bk-book[data-book="${book.id}"]`);

const stageHtml = (book) => `
  <div class="bk-stage bk-cloth" style="${book.cloth}">
    <div class="bk-scrim" aria-hidden="true"></div>
    <div class="bk-shadow" aria-hidden="true"></div>
    <div class="bk-view" aria-hidden="true" inert>
      <div class="bk-model">
        <div class="bk-face bk-back"></div>
        <div class="bk-face bk-page bk-paper bk-side-r">${contentsHtml(book)}</div>
        <div class="bk-face bk-model-spine">${pileButton(book).querySelector(".bk-spine").outerHTML}</div>
        <div class="bk-face bk-fore"></div>
        <div class="bk-face bk-head"></div>
        <div class="bk-face bk-tail"></div>
        <div class="bk-hinge">
          <div class="bk-face bk-cover">${coverHtml(book)}</div>
          <div class="bk-face bk-cover-inside bk-endpaper bk-side-l">
            ${bookplateHtml()}
            <div class="bk-sheet bk-paper bk-side-l" hidden></div>
          </div>
        </div>
      </div>
    </div>
  </div>`;

export class FlyingBook {
  // cover: { angle, swing, settle }, swings a bit too far and settles at angle
  constructor(book, start, size, { nearView, cover }) {
    this.start = start;
    this.nearView = nearView;
    this.cover = cover;
    this.stage = toElement(stageHtml(book));
    const find = (selector) => this.stage.querySelector(selector);
    this.scrim = find(".bk-scrim");
    this.shadow = find(".bk-shadow");
    this.view = find(".bk-view");
    this.model = find(".bk-model");
    this.page = find(".bk-page");
    this.hinge = find(".bk-hinge");
    this.leftSheet = find(".bk-sheet");
    this.resize(size);
  }

  // books.css places everything from these
  resize(size, nearView = this.nearView) {
    this.size = size;
    this.nearView = nearView;
    const { start } = this;
    const lengths = {
      "--bk-page-w": size.width,
      "--bk-page-h": size.height,
      "--bk-thick": size.thickness,
      "--bk-mid-x": size.x,
      "--bk-mid-y": size.y,
      "--bk-shift": size.shift,
      "--bk-pile-l": start.length,
      "--bk-pile-t": start.thickness,
    };
    for (const [name, length] of Object.entries(lengths)) this.stage.style.setProperty(name, `${length}px`);
    this.stage.style.setProperty("--bk-grow", size.height / start.length);
    this.model.style.transform = bookTransform(flightPoses(start, size).opened, size);
  }

  /* ---- keyframes ---- */

  // one frame per pose
  poseFrames(poses, steps) {
    return steps.map(([pose, offset, easing = "linear"]) => ({
      transform: bookTransform(poses[pose], this.size),
      offset,
      easing,
    }));
  }

  // narrow under the closed book, wide under the spread
  shadowShapes() {
    return { narrow: `translateX(${-this.size.shift}px) scaleX(0.5)`, wide: "translateX(0px) scaleX(1)" };
  }

  /* ---- open and close ---- */

  async open() {
    const { start, size, cover } = this;
    const timing = { duration: OPEN_MS, fill: "forwards" };
    const far = `${FLAT_VIEW}px`;
    const near = `${this.nearView}px`;
    const { narrow, wide } = this.shadowShapes();
    const animations = [
      this.model.animate(
        this.poseFrames(flightPoses(start, size), [
          ["start", 0, "cubic-bezier(.3, 0, .3, 1)"],
          ["lifted", 0.17, "cubic-bezier(.4, 0, .6, 1)"],
          ["turning", 0.4, "cubic-bezier(.2, .6, .25, 1)"],
          ["facing", 0.6, "cubic-bezier(.45, 0, .25, 1)"],
          ["opened", 1],
        ]),
        timing,
      ),
      this.view.animate(
        [
          { perspective: far, easing: "cubic-bezier(.5, 0, .5, 1)" },
          { perspective: far, offset: 0.15, easing: "cubic-bezier(.3, 0, .3, 1)" },
          { perspective: near, offset: 0.55 },
          { perspective: near },
        ],
        timing,
      ),
      this.hinge.animate(
        [
          { transform: coverTransform(0, size), easing: "cubic-bezier(.5, 0, .3, 1)" },
          { transform: coverTransform(cover.swing, size), offset: cover.settle, easing: "cubic-bezier(.3, 0, .4, 1)" },
          { transform: coverTransform(cover.angle, size) },
        ],
        { duration: OPEN_MS * 0.42, delay: OPEN_MS * 0.58, fill: "both" },
      ),
      this.scrim.animate([{ opacity: 0 }, { opacity: 0, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 1 }], {
        ...timing,
        easing: "ease-out",
      }),
      this.shadow.animate(
        [
          { opacity: 0, transform: narrow },
          { opacity: 0, transform: narrow, offset: 0.45 },
          { opacity: 0.7, transform: narrow, offset: 0.6 },
          { opacity: 1, transform: wide },
        ],
        { ...timing, easing: "cubic-bezier(.45, 0, .25, 1)" },
      ),
    ];
    if (start.button) start.button.classList.add("bk-out");
    else animations.push(this.model.animate([{ opacity: 0 }, { opacity: 1, offset: 0.16 }, { opacity: 1 }], timing));

    await finished(animations);
    if (!this.stage.isConnected) return;
    // keep the end state as plain styles
    for (const animation of animations) {
      animation.commitStyles();
      animation.cancel();
    }
  }

  async close() {
    const { size } = this;
    this.hinge.style.transform = coverTransform(this.cover.angle, size); // repaints the cover
    const { button } = this.start;
    const start = button ? pileStart(button) : this.start; // the page may have moved
    const timing = { duration: CLOSE_MS, fill: "forwards" };
    const far = `${FLAT_VIEW}px`;
    const near = `${this.nearView}px`;
    const { narrow, wide } = this.shadowShapes();
    const animations = [
      this.hinge.animate(
        [
          { transform: coverTransform(this.cover.angle, size), easing: "cubic-bezier(.5, 0, .3, 1)" },
          { transform: coverTransform(0, size) },
        ],
        { duration: CLOSE_MS * 0.4, fill: "both" },
      ),
      this.model.animate(
        this.poseFrames(flightPoses(start, size), [
          ["opened", 0, "cubic-bezier(.5, 0, .3, 1)"],
          ["facing", 0.4, "cubic-bezier(.45, 0, .6, 1)"],
          ["turning", 0.62, "cubic-bezier(.3, 0, .3, 1)"],
          ["lifted", 0.84, "cubic-bezier(.4, 0, .2, 1)"],
          ["start", 1],
        ]),
        timing,
      ),
      this.view.animate(
        [
          { perspective: near },
          { perspective: near, offset: 0.4, easing: "cubic-bezier(.5, 0, .7, 1)" },
          { perspective: far, offset: 0.85 },
          { perspective: far },
        ],
        timing,
      ),
      this.scrim.animate([{ opacity: 1 }, { opacity: 1, offset: 0.2 }, { opacity: 0, offset: 0.85 }, { opacity: 0 }], {
        ...timing,
        easing: "ease-in",
      }),
      this.shadow.animate(
        [
          { opacity: 1, transform: wide },
          { opacity: 0.7, transform: narrow, offset: 0.4 },
          { opacity: 0, transform: narrow, offset: 0.6 },
          { opacity: 0, transform: narrow },
        ],
        { ...timing, easing: "cubic-bezier(.45, 0, .25, 1)" },
      ),
    ];
    if (this.dimmed) {
      animations.push(this.view.animate([{ opacity: DIMMED }, { opacity: 1, offset: 0.18 }, { opacity: 1 }], timing));
    }
    if (!button) {
      animations.push(this.model.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], timing));
    }
    await finished(animations);
    await this.showPileBook();
  }

  // painted under the 3D copy first, avoids a flicker
  showPileBook() {
    this.start.button?.classList.remove("bk-out");
    return nextFrame();
  }

  /* ---- other states ---- */

  // behind the phone cards
  dim() {
    this.dimmed = true;
    this.view.animate([{ opacity: 1 }, { opacity: DIMMED }], { duration: 420, easing: "ease-out", fill: "forwards" });
  }

  // reduced motion, nothing flies
  fadeIn() {
    this.start.button?.classList.add("bk-out");
    this.scrim.style.opacity = 1;
    this.shadow.style.opacity = 1;
    return finished([this.stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" })]);
  }

  async fadeOut() {
    const timing = { duration: 200, easing: "ease-in", fill: "forwards" };
    await finished([this.stage.animate([{ opacity: 1 }, { opacity: 0 }], timing)]);
    await this.showPileBook();
  }

  // copies of the pages being read, for the way back
  showSpread(leftPage, rightPage) {
    this.page.classList.toggle("bk-paper", Boolean(rightPage));
    this.page.classList.toggle("bk-endpaper", !rightPage);
    if (rightPage) copyPage(rightPage, this.page);
    else this.page.replaceChildren();
    this.leftSheet.hidden = !leftPage;
    if (leftPage) copyPage(leftPage, this.leftSheet);
  }
}
