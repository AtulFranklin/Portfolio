// full screen computer, a dialog with a copy of the inline monitor
import { prefersReducedMotion, readStorage, setModalOpen, writeStorage } from "../utils.js";
import { Machine } from "./machine.js";

export class Fullscreen extends Machine {
  constructor(dialog, monitor) {
    dialog.querySelector(".rt-room").append(monitor);
    super(dialog);
    this.dialog = dialog;
    this.stage = "off";
    this.#renameButtons();

    dialog.addEventListener("click", (event) => this.#onDialogClick(event));
    // escape plays the switch off first
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      this.powerOff();
    });
    dialog.addEventListener("close", () => this.#onClosed());
  }

  // closing the document also shuts down here
  #renameButtons() {
    this.root.querySelector(".rt-exit").textContent = "Exit and shut down";
    this.docWindow.querySelector(".rt-closebox").ariaLabel = "Close document and shut down";
    this.powerButton.ariaLabel = "Shut down";
  }

  #onDialogClick({ target }) {
    if (target === this.dialog || target.matches(".rt-room")) this.powerOff();
    // the page scrolls to the projects behind it
    if (target.closest(".rt-icon-projects")) this.dialog.close();
  }

  async open() {
    this.dialog.showModal();
    setModalOpen(true);
    this.turnOn();
    if (prefersReducedMotion()) return this.showDoc(true);

    const warm = readStorage("sessionStorage", "retroBooted") === "1";
    writeStorage("sessionStorage", "retroBooted", "1");
    const booting = this.boot({ warm });
    this.skipButton.focus();
    await booting;
    if (!this.root.querySelector(".rt-monitor").contains(document.activeElement)) this.showDoc(true);
  }

  closeDoc() {
    this.powerOff();
  }

  async powerOff() {
    if (this.poweringOff) return;
    await this.turnOff();
    this.dialog.close();
  }

  // the browser gives the focus back to the button that opened it
  #onClosed() {
    this.newRun();
    this.games.endGame();
    this.stage = "off";
    setModalOpen(false);
  }
}
