// HTML of the book pages, and moving them around
import { books } from "../projects-data.js";
import { esc } from "../utils.js";

const OWNER = "Atul Abraham";

/* ---- small pieces ---- */

const twoDigits = (number) => String(number).padStart(2, "0");
const ARROW = '<span aria-hidden="true">→</span>';

export const volume = (book) => `Vol. ${twoDigits(books.indexOf(book) + 1)}`;

export const nextBook = (book) => books[(books.indexOf(book) + 1) % books.length];

export const emblem = (book, className) =>
  `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true"><use href="#book-${book.icon}" /></svg>`;

export const coverHtml = (book) => `
  <span class="bk-cover-frame"></span>
  <p class="bk-cover-volume">${volume(book)}</p>
  ${emblem(book, "bk-cover-emblem")}
  <p class="bk-cover-title">${esc(book.title)}</p>
  <span class="bk-cover-rule"></span>
  <p class="bk-cover-count">${book.count}</p>
  <p class="bk-cover-foot">${book.years}<span>${OWNER}</span></p>`;

export const bookplateHtml = () => `<div class="bk-plate"><span>Ex libris</span><b>${OWNER}</b></div>`;

/* ---- pages ---- */

// data-spread: 0 is the contents, then one spread per project
export function contentsHtml(book) {
  const rows = book.projects.map(
    (project, index) => `
      <li><button type="button" class="bk-toc-row" data-spread="${index + 1}">
        <span class="bk-toc-name">${esc(project.title)}</span>
        <span class="bk-toc-dots"></span>
        <span class="bk-toc-year">${esc(project.year)}</span>
      </button></li>`,
  );
  return `
    <div class="bk-text bk-text-contents bk-scroll">
      <p class="bk-toc-volume">${twoDigits(books.indexOf(book) + 1)} / ${twoDigits(books.length)}</p>
      ${emblem(book, "bk-page-emblem")}
      <h3 class="bk-toc-title">${esc(book.title)}</h3>
      <p class="bk-page-meta">${[book.count, book.years].filter(Boolean).join(" · ")}</p>
      <p class="bk-toc-label">Contents</p>
      <ol>${rows.join("")}</ol>
    </div>`;
}

const runningHead = (book) => `<p class="bk-running">${volume(book)} · ${esc(book.title)}</p>`;

// left: picture, title, tags
function projectHtml(book, project, pageNumber) {
  const tags = project.tags.map((tag) => `<li>${esc(tag)}</li>`).join("");
  return `
    <div class="bk-text bk-text-left">
      ${runningHead(book)}
      <div class="bk-body bk-body-print bk-scroll">
        <figure class="bk-print">
          <span class="bk-print-blank">${emblem(book, "bk-print-emblem")}</span>
          ${project.image ? `<img src="${esc(project.image)}" alt="${esc(project.title)} cover" loading="lazy" width="1200" height="750" />` : ""}
          <i class="bk-tape bk-tape-l"></i><i class="bk-tape bk-tape-r"></i>
        </figure>
        ${project.year ? `<p class="bk-year">${esc(project.year)}</p>` : ""}
        <h3 class="bk-name">${esc(project.title)}</h3>
        ${tags ? `<ul class="bk-tags" aria-label="Tags">${tags}</ul>` : ""}
      </div>
      <p class="bk-number">${pageNumber}</p>
    </div>`;
}

// right: about, highlights, links
function notesHtml(project, pageNumber) {
  const points = project.points.map((point) => `<li>${esc(point)}</li>`).join("");
  const links = project.links
    .map(({ href, label }) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} ${ARROW}</a>`)
    .join("");
  return `
    <div class="bk-text bk-text-right">
      <p class="bk-running">${esc(project.title)}</p>
      <div class="bk-body bk-scroll">
        <p class="bk-section">About</p>
        <p class="bk-blurb">${esc(project.blurb)}</p>
        ${points ? `<p class="bk-section">Highlights</p><ul class="bk-points">${points}</ul>` : ""}
        ${links ? `<div class="bk-links">${links}</div>` : ""}
      </div>
      <p class="bk-number">${pageNumber}</p>
    </div>`;
}

function endHtml(book, pageNumber) {
  const next = nextBook(book);
  return `
    <div class="bk-text bk-text-left">
      ${runningHead(book)}
      <div class="bk-body bk-body-end bk-scroll">
        ${emblem(book, "bk-page-emblem")}
        <h3 class="bk-end-title">End of ${volume(book)}</h3>
        <p class="bk-page-meta">${esc(book.title)} · ${book.count}</p>
        <span class="bk-end-rule"></span>
        <div class="bk-end-buttons">
          <button type="button" class="btn btn-primary btn-sm" data-next-book>Next book: ${esc(next.title)} ${ARROW}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-close>Back to shelf</button>
        </div>
      </div>
      <p class="bk-number">${pageNumber}</p>
    </div>`;
}

export function toElement(html) {
  const holder = document.createElement("div");
  holder.innerHTML = html;
  return holder.firstElementChild;
}

// left[n] and right[n] face each other, null is the bare endpaper
export function createPages(book) {
  const lefts = book.projects.map((project, index) => projectHtml(book, project, 2 * index + 2));
  const rights = book.projects.map((project, index) => notesHtml(project, 2 * index + 3));
  const end = endHtml(book, 2 * book.projects.length + 2);
  return {
    left: [null, ...lefts.map(toElement), toElement(end)],
    right: [toElement(contentsHtml(book)), ...rights.map(toElement), null],
  };
}

/* ---- scrolling inside a page ---- */

const scrollerOf = (page) => (page.matches(".bk-scroll") ? page : page.querySelector(".bk-scroll"));

// fade at the bottom while there is more to read
export function updateScrollHint(page) {
  const scroller = scrollerOf(page);
  const below = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
  scroller.classList.toggle("is-more", below > 2);
}

// moving an element resets its scroll
export function movePage(page, parent) {
  const { scrollTop } = scrollerOf(page);
  parent.prepend(page);
  scrollerOf(page).scrollTop = scrollTop;
}

export function copyPage(page, parent) {
  const copy = page.cloneNode(true);
  parent.replaceChildren(copy);
  scrollerOf(copy).scrollTop = scrollerOf(page).scrollTop;
}
