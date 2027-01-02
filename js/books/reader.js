// desktop reader: the opened book in a dialog, with page turns and controls
import { esc, prefersReducedMotion, setModalOpen, wait } from "../utils.js";
import { clamp, pileStart, readerSize, rectStart } from "./geometry.js";
import { FlyingBook, pileButton } from "./model.js";
import { fadeSpread, showPage, showSpread, turnLeaves } from "./page-turn.js";
import { bookplateHtml, createPages, nextBook, toElement, updateScrollHint, volume } from "./pages.js";

const COVER = { angle: -180, swing: -183, settle: 0.86 }; // flat under the left page
const nearView = (size) => 2000 * size.zoom;

const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${name}" /></svg>`;

const headHtml = (book) => `
  <div class="bk-reader-head">
    <div class="pill-head">
      <span id="bookTitle">${esc(book.title)}</span>
      <button type="button" class="icon-btn" data-close aria-label="Close book">${icon("close")}</button>
    </div>
  </div>`;

const spreadHtml = () => `
  <div class="bk-open">
    <div class="bk-board bk-endpaper bk-side-l">${bookplateHtml()}</div>
    <div class="bk-board bk-endpaper bk-side-r"></div>
    <div class="bk-sheet bk-paper bk-side-l" hidden></div>
    <div class="bk-sheet bk-paper bk-side-r"></div>
    <div class="bk-cast bk-side-l"></div>
    <div class="bk-cast bk-side-r"></div>
    <div class="bk-leaves" aria-hidden="true"></div>
    <button type="button" class="bk-edge bk-side-l" data-turn="-1" tabindex="-1" aria-hidden="true"></button>
    <button type="button" class="bk-edge bk-side-r" data-turn="1" tabindex="-1" aria-hidden="true"></button>
  </div>`;

const controlsHtml = () => `
  <div class="bk-reader-bar">
    <div class="bk-controls">
      <button type="button" class="icon-btn" data-turn="-1" aria-label="Previous page">${icon("left")}</button>
      <span class="bk-count" aria-hidden="true"></span>
      <button type="button" class="icon-btn" data-turn="1" aria-label="Next page">${icon("right")}</button>
    </div>
  </div>
  <p class="bk-live" aria-live="polite" aria-atomic="true"></p>`;

// edges of the pages below, one line per leaf
function pageEdges(leaves, direction) {
  const lines = Array.from({ length: clamp(leaves, 0, 4) }, (_, index) => {
    const step = index + 1;
    const color = step % 2 ? "var(--bk-paper-edge)" : "var(--bk-paper-line)";
    return `${direction * step * 1.5}px ${step * 0.75}px 0 ${color}`;
  });
  return lines.join(", ") || "0 0 0 transparent";
}

class Reader {
  current = 0; // spread on show, 0 is the contents
  wanted = 0; // spread to end up on
  ready = false; // open and not closing
  closing = false;

  constructor(book, start) {
    this.book = book;
    this.pages = createPages(book);
    this.last = this.pages.right.length - 1;
    this.returnFocus = start.button ?? document.activeElement;
    this.buildDialog(start);
    this.updateControls();
    showPage(this.spread.rightSlot, this.pages.right[0]);
    this.listen();
  }

  buildDialog(start) {
    const size = readerSize(start);
    this.flight = new FlyingBook(this.book, start, size, { nearView: nearView(size), cover: COVER });
    this.stage = this.flight.stage;
    this.stage.insertAdjacentHTML("beforeend", headHtml(this.book) + spreadHtml() + controlsHtml());
    this.dialog = toElement('<dialog class="bk-reader" aria-labelledby="bookTitle" autofocus tabindex="-1"></dialog>');
    this.dialog.append(this.stage);

    const find = (selector) => this.stage.querySelector(selector);
    this.spread = {
      pages: this.pages,
      board: find(".bk-open"),
      leftSlot: find(".bk-open > .bk-sheet.bk-side-l"),
      rightSlot: find(".bk-open > .bk-sheet.bk-side-r"),
      leftCast: find(".bk-cast.bk-side-l"),
      rightCast: find(".bk-cast.bk-side-r"),
      leaves: find(".bk-leaves"),
    };
    this.leftEdge = find(".bk-edge.bk-side-l");
    this.rightEdge = find(".bk-edge.bk-side-r");
    this.previousButton = find(".bk-controls [data-turn='-1']");
    this.nextButton = find(".bk-controls [data-turn='1']");
    this.count = find(".bk-count");
    this.live = find(".bk-live");
  }

  /* ---- events ---- */

  listen() {
    const { dialog } = this;
    dialog.addEventListener("click", (event) => this.onClick(event.target));
    dialog.addEventListener("keydown", (event) => this.onKey(event));
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      this.close();
    });
    dialog.addEventListener("close", () => this.cleanUp());
    dialog.addEventListener("scroll", (event) => this.onScroll(event.target), { capture: true });
    window.addEventListener("resize", this.onResize);
  }

  onClick(target) {
    if (target === this.dialog) {
      if (this.ready) this.close();
      return;
    }
    const button = target.closest("button:not([aria-disabled='true'])");
    if (!button) return;
    const { turn, spread } = button.dataset;
    if (turn) this.turnTo(this.wanted + Number(turn));
    else if (spread) this.turnTo(Number(spread));
    else if (button.matches("[data-next-book]")) this.openNextBook();
    else if (button.matches("[data-close]")) this.close();
  }

  onKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const scrolling = event.target.closest(".bk-scroll");
    const actions = {
      Escape: () => this.close(),
      ArrowRight: () => this.turnTo(this.wanted + 1),
      ArrowLeft: () => this.turnTo(this.wanted - 1),
      ...(!scrolling && { Home: () => this.turnTo(0), End: () => this.turnTo(this.last) }),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  onScroll(scroller) {
    if (scroller.matches(".bk-scroll")) updateScrollHint(scroller.closest(".bk-text"));
  }

  onResize = () => {
    if (!this.ready) return;
    const size = readerSize(this.flight.start);
    this.flight.resize(size, nearView(size));
    for (const page of this.spread.board.querySelectorAll(".bk-text")) updateScrollHint(page);
  };

  /* ---- turning pages ---- */

  // can change while a leaf is in the air, the loop below picks it up
  turnTo(number, quick = false) {
    if (!this.ready) return;
    this.wanted = clamp(number, 0, this.last);
    if (this.wanted !== this.current) this.turning ??= this.turnPages(quick);
  }

  async turnPages(quick) {
    while (this.wanted !== this.current && !this.closing) {
      await this.turnOnce(this.wanted, quick);
      quick = true;
    }
    this.turning = null;
    if (!this.closing) this.announce();
  }

  async turnOnce(to, quick) {
    const from = this.current;
    // keeps focus off pages that move
    if (this.spread.board.contains(document.activeElement)) {
      const button = to > from ? this.nextButton : this.previousButton;
      button.focus({ preventScroll: true });
    }
    this.preload(to);
    if (prefersReducedMotion()) await fadeSpread(this.spread, to);
    else await turnLeaves(this.spread, from, to, quick);
    this.current = to;
    this.updateControls();
  }

  // lazy pictures on the spreads around this one
  preload(number) {
    for (const page of this.pages.left.slice(Math.max(0, number - 1), number + 3)) {
      const picture = page?.querySelector("img");
      if (picture) picture.loading = "eager";
    }
  }

  updateControls() {
    const { current, last } = this;
    this.count.textContent = `${current + 1} / ${last + 1}`;
    this.previousButton.ariaDisabled = String(current === 0);
    this.nextButton.ariaDisabled = String(current === last);
    this.leftEdge.hidden = current === 0;
    this.rightEdge.hidden = current === last;
    this.spread.leftSlot.style.setProperty("--bk-stack", pageEdges(current - 1, -1));
    this.spread.rightSlot.style.setProperty("--bk-stack", pageEdges(last - current - 1, 1));
  }

  announce() {
    const { book, current, last } = this;
    const titles = ["Contents", ...book.projects.map((project) => project.title), `End of ${volume(book)}`];
    this.live.textContent = `${titles[current]}, ${current + 1} of ${last + 1}`;
  }

  /* ---- open and close ---- */

  async open(projectTitle) {
    const number = this.book.projects.findIndex((project) => project.title === projectTitle) + 1;
    document.body.append(this.dialog);
    setModalOpen(true);
    this.dialog.showModal();
    updateScrollHint(this.pages.right[0]);
    this.preload(number);

    this.opened = prefersReducedMotion() ? this.fadeIn(number) : this.flight.open();
    await this.opened;
    this.stage.classList.add("is-ready");
    this.nextButton.focus({ preventScroll: true });
    if (this.closing) return;
    this.ready = true;
    this.hideModel();
    if (number === this.current) this.announce();
    else this.turnTo(number, true);
  }

  fadeIn(number) {
    this.current = this.wanted = number;
    showSpread(this.spread, number);
    this.updateControls();
    this.stage.classList.add("is-ready", "is-flat");
    return this.flight.fadeIn();
  }

  // once the flat pages have faded in over it
  async hideModel() {
    await wait(220);
    if (!this.closing) this.stage.classList.add("is-flat");
  }

  async close() {
    if (this.closing) return;
    this.closing = true;
    this.ready = false;
    await this.opened;
    await this.turning;
    document.body.classList.remove("modal-open"); // page can scroll while the book flies back
    if (prefersReducedMotion()) await this.flight.fadeOut();
    else {
      this.flight.showSpread(this.pages.left[this.current], this.pages.right[this.current]);
      this.stage.classList.remove("is-ready", "is-flat");
      await this.flight.close();
    }
    this.dialog.close();
  }

  cleanUp() {
    this.dialog.remove();
    this.flight.showPileBook();
    window.removeEventListener("resize", this.onResize);
    setModalOpen(false);
    this.returnFocus.focus({ preventScroll: true });
    this.afterClose?.();
  }

  // from the pile again if that book is on screen
  openNextBook() {
    const next = nextBook(this.book);
    const fromPile = Boolean(this.flight.start.button);
    this.afterClose = () => {
      const button = pileButton(next);
      const { top, bottom } = button.getBoundingClientRect();
      const onScreen = bottom >= 0 && top <= window.innerHeight;
      openReader(next, fromPile && onScreen ? { button } : {});
    };
    this.close();
  }
}

// button: pile book to fly out of, from: rect of a list row
export function openReader(book, { button, from, project }) {
  const start = button ? pileStart(button) : rectStart(from);
  new Reader(book, start).open(project);
}
