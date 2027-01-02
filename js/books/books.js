// project books: desktop opens a reader, phones open a stack of cards
import { books } from "../projects-data.js";
import { isPhone } from "../utils.js";
import { openCards, openCardsFromPile, setupCardStack } from "./card-stack.js";
import { openReader } from "./reader.js";

const findBook = (id) => books.find((book) => book.id === id);

// one book at a time
const isBookOut = () => document.querySelector(".bk-stage") !== null;

function onPileClick(event) {
  const button = event.target.closest(".bk-book");
  if (!button || isBookOut()) return;
  const book = findBook(button.dataset.book);
  if (isPhone()) openCardsFromPile(book, button);
  else openReader(book, { button });
}

// from: rect of the clicked list row
export function openBook(bookId, { project, from }) {
  const book = findBook(bookId);
  if (isPhone()) openCards(book, project);
  else if (!isBookOut()) openReader(book, { from, project });
}

export function setupBooks() {
  document.querySelector(".bk-pile").addEventListener("click", onPileClick);
  setupCardStack();
}
