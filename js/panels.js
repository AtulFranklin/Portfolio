// popups and the links that open them
// content comes from the <template id="panel-..."> blocks in index.html
import { openBook } from "./books/books.js";
import { setModalOpen } from "./utils.js";

const dialog = document.getElementById("panelDialog");
const title = document.getElementById("panelTitle");
const body = document.getElementById("panelBody");
let lastFocus = null;

function openPanel(name) {
  const template = document.getElementById(`panel-${name}`);
  title.textContent = template.dataset.title;
  body.replaceChildren(template.content.cloneNode(true));

  if (!dialog.open) {
    lastFocus = document.activeElement;
    dialog.showModal();
    setModalOpen(true);
  }
  body.scrollTop = 0;
  body.focus({ preventScroll: true });
}

function onDialogClick(event) {
  const onBackdrop = event.target.matches("#panelDialog, .panel-body, .overlay-head");
  if (onBackdrop || event.target.closest("[data-close]")) dialog.close();
}

function onDialogClose() {
  if (document.querySelector("dialog[open]")) return; // a book took over
  setModalOpen(false);
  lastFocus?.focus({ preventScroll: true });
}

// project in the "all projects" list, the book flies out of the clicked row
function openListedProject(row) {
  const from = row.getBoundingClientRect();
  dialog.close();
  openBook(row.dataset.book, { project: row.dataset.project, from });
}

export function setupPanels() {
  dialog.addEventListener("click", onDialogClick);
  dialog.addEventListener("close", onDialogClose);

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-open], .list-row");
    if (!target) return;
    if (target.dataset.open) openPanel(target.dataset.open);
    else openListedProject(target);
  });
}
