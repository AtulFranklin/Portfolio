// phone reader: a popup with one scrolling card per project
import { esc, finished, prefersReducedMotion, setModalOpen } from "../utils.js";
import { clamp, phonePlace, phoneSize, pileStart } from "./geometry.js";
import { FlyingBook } from "./model.js";
import { nextBook } from "./pages.js";
import { books } from "../projects-data.js";

const COVER = { angle: -166, swing: -174, settle: 0.84 }; // stays a bit open
const SWIPE = 70; // px

const dialog = document.getElementById("stackDialog");
const title = document.getElementById("stackTitle");
const body = document.getElementById("stackBody");
const nextButton = document.getElementById("nextStackBtn");

let shownBook = null;
let source = null; // { book, flight, rect } the cards came out of

/* ---- cards ---- */

function cardHtml(project, index) {
  const points = project.points.map((point) => `<li>${esc(point)}</li>`).join("");
  const tags = project.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join("");
  const links = project.links
    .map(({ href, label }) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} →</a>`)
    .join("");
  return `
    <article class="card" style="animation-delay: ${prefersReducedMotion() ? 0 : index * 70}ms">
      <div class="card-media">
        ${project.image ? `<img src="${esc(project.image)}" alt="${esc(project.title)} cover" loading="lazy" width="1200" height="750" />` : ""}
        ${project.year ? `<span class="year">${esc(project.year)}</span>` : ""}
      </div>
      <div class="card-body">
        <h3>${esc(project.title)}</h3>
        <p class="blurb">${esc(project.blurb)}</p>
        ${points ? `<ul class="points">${points}</ul>` : ""}
        <div class="tags">${tags}</div>
        ${links ? `<div class="card-links">${links}</div>` : ""}
      </div>
    </article>`;
}

// flip: cards fly out of the book, otherwise they slide in
function showCards(book, { flip = false } = {}) {
  shownBook = book;
  title.textContent = book.title;
  body.innerHTML = book.projects.map(cardHtml).join("");
  body.classList.toggle("flip", flip);
  nextButton.innerHTML = `${esc(nextBook(book).title)} <span aria-hidden="true">→</span>`;
  if (!dialog.open) {
    setModalOpen(true);
    dialog.showModal();
  }
  body.scrollTop = 0;
  body.focus({ preventScroll: true });
}

// first cards on screen, the rest are not worth animating
function topCards() {
  const onScreen = (card) => {
    const { top, bottom } = card.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  };
  return [...body.children].filter(onScreen).slice(0, 3);
}

// card shrunk and tipped over onto the book page
function tuckedIn(card) {
  const page = source.rect;
  const box = card.getBoundingClientRect();
  const x = page.left + page.width / 2 - (box.left + box.width / 2);
  const y = page.top + page.height / 2 - (box.top + box.height / 2);
  const scale = clamp(page.width / box.width, 0.08, 0.6);
  return `translate(${x}px, ${y}px) scale(${scale}) rotateX(78deg)`;
}

function flyCardsOut() {
  topCards().forEach((card, index) => {
    card.animate(
      [
        { transform: tuckedIn(card), opacity: 0 },
        { opacity: 1, offset: 0.3 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 760, delay: index * 90, easing: "cubic-bezier(.2, .75, .15, 1)", fill: "backwards" },
    );
  });
}

function flyCardsBack() {
  const animations = topCards()
    .reverse()
    .map((card, index) =>
      card.animate(
        [
          { transform: "none", opacity: 1 },
          { opacity: 1, offset: 0.7 },
          { transform: tuckedIn(card), opacity: 0 },
        ],
        { duration: 460, delay: index * 60, easing: "cubic-bezier(.5, 0, .75, 0)", fill: "forwards" },
      ),
    );
  return finished(animations);
}

/* ---- open and close ---- */

// straight to the cards, scrolled to one project if given
export function openCards(book, projectTitle) {
  showCards(book);
  const index = book.projects.findIndex((project) => project.title === projectTitle);
  if (index > 0) body.scrollTop = body.children[index].offsetTop - body.children[0].offsetTop;
}

export async function openCardsFromPile(book, button) {
  if (prefersReducedMotion()) {
    openCards(book);
    return;
  }
  const start = pileStart(button);
  const flight = new FlyingBook(book, start, phoneSize(start), { nearView: 2000, cover: COVER });
  document.body.append(flight.stage);
  await flight.open();
  source = { book, flight, rect: flight.page.getBoundingClientRect() };
  showCards(book, { flip: true });
  flyCardsOut();
  flight.dim();
}

async function closeCards() {
  if (dialog.classList.contains("closing")) return;
  // cards of another book cannot go back into this one
  if (source?.book === shownBook) {
    dialog.classList.add("closing");
    await flyCardsBack();
  }
  dialog.close();
}

async function onDialogClose() {
  dialog.classList.remove("closing");
  setModalOpen(false);
  if (!source) return;
  const { flight } = source;
  source = null;
  await flight.close();
  flight.stage.remove();
}

// keeps the open book centred, same size
function onResize() {
  if (!source) return;
  const { flight } = source;
  flight.resize({ ...flight.size, ...phonePlace(flight.size.width) });
}

/* ---- controls ---- */

function showNeighbour(step) {
  const index = books.indexOf(shownBook) + step;
  showCards(books.at(index % books.length));
}

function onDialogClick({ target }) {
  const onBackdrop = target.matches("#stackDialog, .stack, .overlay-head");
  if (onBackdrop || target.closest("[data-close]")) closeCards();
}

function onKey(event) {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  showNeighbour(step);
}

// swipe sideways for the next or previous book
function listenForSwipes() {
  let start = null;
  dialog.addEventListener("touchstart", (event) => (start = event.touches[0]), { passive: true });
  dialog.addEventListener("touchend", (event) => {
    const end = event.changedTouches[0];
    const x = end.clientX - start.clientX;
    const y = end.clientY - start.clientY;
    if (Math.abs(x) > SWIPE && Math.abs(x) > Math.abs(y) * 1.6) showNeighbour(x < 0 ? 1 : -1);
  });
}

export function setupCardStack() {
  dialog.addEventListener("click", onDialogClick);
  dialog.addEventListener("keydown", onKey);
  dialog.addEventListener("close", onDialogClose);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeCards();
  });
  nextButton.addEventListener("click", () => showNeighbour(1));
  listenForSwipes();
  window.addEventListener("resize", onResize);
}
