// one ATUL-OS computer: power, boot, document window and file menu
import { prefersReducedMotion, wait } from "../utils.js";
import { runSetup, writeBootLog, zoomRectangles } from "./boot.js";
import { GamesWindow } from "./games-window.js";

const POWER_OFF_TIME = 420;

export class Machine {
  #run = 0;
  poweringOff = false;
  #stageBeforeGames = "desk";

  constructor(root) {
    this.root = root;
    this.screen = root.querySelector(".rt-screen");
    this.bootLog = root.querySelector(".rt-boot");
    this.desk = root.querySelector(".rt-desk");
    this.docIcon = root.querySelector(".rt-icon-doc");
    this.docWindow = root.querySelector(".rt-win-doc");
    this.docName = this.docWindow.querySelector(".rt-title").textContent;
    this.page = root.querySelector(".rt-work");
    this.fileButton = root.querySelector(".rt-menu-btn");
    this.fileMenu = root.querySelector(".rt-dropdown");
    this.gamesIcon = root.querySelector(".rt-icon-games");
    this.skipButton = root.querySelector(".rt-skip");
    this.wakeButton = root.querySelector(".rt-wake");
    this.powerButton = root.querySelector(".rt-power");
    this.liveText = root.querySelector(".rt-live");
    this.games = new GamesWindow(this);

    // data-action of the buttons
    this.actions = {
      power: () => this.togglePower(),
      "shut-down": () => this.powerOff(),
      skip: () => this.skipBoot(),
      "file-menu": () => this.toggleFileMenu(this.fileMenu.hidden),
      "open-doc": () => this.openDoc(),
      "close-doc": () => this.closeDoc(),
      "open-games": () => this.openGames(),
      "close-games": () => this.closeGames(),
      "select-game": () => this.games.showPicker(),
      "play-game": (tile) => this.games.play(tile.dataset.game),
      "start-game": () => this.games.start(),
      "toggle-sound": () => this.games.toggleSound(),
    };
    root.addEventListener("click", (event) => this.#onClick(event));
    root.addEventListener("keydown", (event) => this.#onKeydown(event));
  }

  // off, power, boot, setup, desk, doc or games, retro.css shows the matching layers
  get stage() {
    return this.screen.dataset.stage;
  }
  set stage(stage) {
    this.screen.dataset.stage = stage;
  }

  #onClick({ target, detail: clicks }) {
    if (!target.closest(".rt-filewrap")) this.toggleFileMenu(false);
    const button = target.closest("[data-action]");
    if (!button || this.poweringOff) return;
    // one click opens, the second click of a double click would open it again
    const { action } = button.dataset;
    if (clicks > 1 && ["open-doc", "open-games", "play-game"].includes(action)) return;
    this.actions[action](button);
  }

  #onKeydown(event) {
    if (event.key !== "Escape" || this.poweringOff) return;
    if (!this.fileMenu.hidden) {
      this.toggleFileMenu(false);
      this.fileButton.focus({ preventScroll: true });
    } else if (this.stage === "games") {
      this.games.goBack();
    } else {
      return;
    }
    // full screen stays open
    event.preventDefault();
  }

  // screen reader text, cleared first so the same text is read again
  say(text) {
    this.liveText.textContent = "";
    setTimeout(() => (this.liveText.textContent = text), 30);
  }

  toggleFileMenu(open) {
    this.fileMenu.hidden = !open;
    this.fileButton.setAttribute("aria-expanded", open);
    if (open) this.fileMenu.querySelector(".rt-mi").focus({ preventScroll: true });
  }

  /* ---- power ---- */

  // stops the running boot or zoom, its pause() never ends so it goes no further
  newRun() {
    const run = ++this.#run;
    this.desk.querySelectorAll(".rt-zoom").forEach((rectangle) => rectangle.remove());
    return (ms) => new Promise((resolve) => setTimeout(() => run === this.#run && resolve(), ms));
  }

  togglePower() {
    return this.stage === "off" ? this.powerOn() : this.powerOff();
  }

  powerOn() {
    const wakeFocused = document.activeElement === this.wakeButton;
    this.turnOn();
    if (prefersReducedMotion()) return this.showDoc(wakeFocused);
    this.boot();
    this.say("Starting up.");
    if (wakeFocused) this.skipButton.focus({ preventScroll: true });
  }

  async powerOff() {
    const hadFocus = this.screen.contains(document.activeElement);
    await this.turnOff();
    this.say("Computer switched off. Press the power button to switch it on.");
    if (hadFocus) this.powerButton.focus({ preventScroll: true });
  }

  turnOn() {
    this.root.classList.add("rt-on");
    this.page.scrollTop = 0;
  }

  // picture collapses to a dot
  async turnOff() {
    this.poweringOff = true;
    this.newRun();
    this.toggleFileMenu(false);
    this.games.endGame();
    this.root.classList.remove("rt-on");
    if (!prefersReducedMotion()) {
      this.screen.classList.add("rt-poweroff");
      await wait(POWER_OFF_TIME);
      this.screen.classList.remove("rt-poweroff");
    }
    this.stage = "off";
    this.poweringOff = false;
  }

  /* ---- boot ---- */

  // a warm restart has a short log and no setup
  async boot({ warm = false } = {}) {
    const pause = this.newRun();
    this.stage = "power";
    await pause(warm ? 260 : 480);

    this.stage = "boot";
    await writeBootLog(this.bootLog, this.docName, warm, pause);
    if (!warm) {
      this.stage = "setup";
      await runSetup(this.root, this.docName, pause);
    }

    // the skip button is hidden from here on
    const skipFocused = document.activeElement === this.skipButton;
    this.stage = "desk";
    await pause(warm ? 100 : 220);
    await this.#zoomDoc(warm ? 200 : 280, pause);
    this.showDoc(skipFocused);
  }

  skipBoot() {
    this.newRun();
    this.showDoc(true);
  }

  /* ---- document window ---- */

  #zoomDoc(duration, pause) {
    return zoomRectangles(this.desk, this.docIcon, this.docWindow, duration, pause);
  }

  showDoc(takeFocus) {
    this.stage = "doc";
    this.say(`${this.docName} is open.`);
    if (takeFocus) this.page.focus({ preventScroll: true });
  }

  async openDoc() {
    if (this.stage === "games") this.#leaveGames();
    if (this.stage === "doc") return this.page.focus({ preventScroll: true });
    const pause = this.newRun();
    if (!prefersReducedMotion()) await this.#zoomDoc(260, pause);
    this.showDoc(true);
  }

  closeDoc() {
    const hadFocus = this.docWindow.contains(document.activeElement);
    this.toggleFileMenu(false);
    this.stage = "desk";
    this.say(`Document closed. ${this.docName} is on the desktop; open it to read it again.`);
    if (hadFocus) this.docIcon.focus({ preventScroll: true });
  }

  /* ---- games window ---- */

  async openGames() {
    if (this.stage === "games") return this.games.focus();
    const pause = this.newRun();
    this.#stageBeforeGames = this.stage;
    const loading = this.games.load();
    if (!prefersReducedMotion()) {
      await zoomRectangles(this.desk, this.gamesIcon, this.games.window, 260, pause);
    }
    await loading;
    // something else may have been opened while loading
    await pause(0);
    this.stage = "games";
    this.say("Games is open.");
    this.games.focus();
  }

  closeGames() {
    if (this.stage !== "games") return;
    const { activeElement } = document;
    const hadFocus = activeElement === this.root || this.games.window.contains(activeElement);
    this.#leaveGames();
    this.say("Games closed.");
    if (!hadFocus) return;
    // small screens hide the icons behind the document
    const iconVisible = this.gamesIcon.checkVisibility({ visibilityProperty: true });
    (iconVisible ? this.gamesIcon : this.page).focus({ preventScroll: true });
  }

  #leaveGames() {
    this.games.endGame();
    this.stage = this.#stageBeforeGames;
  }
}
