// games window: picker, play view and the dialogs around a round
import { readStorage } from "../utils.js";

// one line per game, loaded when the window opens first
const gameFiles = [async () => (await import("../fishing/fishing.js")).fishing];

/* ---- markup ---- */

const pickerHTML = (games) => `
  <div class="rt-gpick">
    <h3 class="rt-gpick-h">Select game</h3>
    <ul class="rt-glist" role="list">${games.map(tileHTML).join("")}</ul>
  </div>`;

const tileHTML = (game) => `
  <li class="rt-gtile" data-action="play-game" data-game="${game.id}">
    <canvas class="rt-gthumb" width="320" height="200" aria-hidden="true"></canvas>
    <div class="rt-ginfo">
      <p class="rt-gname">${game.name}</p>
      <p class="rt-gblurb">${game.blurb}</p>
      <p class="rt-gbest">Best: ${game.best()}</p>
    </div>
    <button type="button" class="rt-btn rt-gplay-btn" aria-label="Play ${game.name}">Play</button>
  </li>`;

const playHTML = (game) => `
  <div class="rt-gplay">
    <div class="rt-game-stage">
      <div class="rt-game-box">
        <canvas tabindex="0" aria-label="${game.name} game, move the mouse up and down to move the hook"></canvas>
      </div>
      <div class="rt-game-dlg"></div>
    </div>
  </div>`;

const dialogHTML = (title, text, buttons) => `
  <div class="rt-win rt-win-dialog rt-gdlg" role="dialog" aria-label="${title}">
    <div class="rt-titlebar"><span class="rt-title">${title}</span></div>
    <div class="rt-gdlg-body">
      <svg class="rt-gdlg-icon" aria-hidden="true"><use href="assets/retro-icons.svg#games" /></svg>
      <div class="rt-gdlg-text">${text}</div>
    </div>
    <div class="rt-gdlg-btns">${buttons}</div>
  </div>`;

function readyDialog(game) {
  const [first, ...rest] = game.help;
  return dialogHTML(
    game.name,
    `<p class="rt-gdlg-h">${first}</p>${rest.map((line) => `<p>${line}</p>`).join("")}`,
    `<button type="button" class="rt-btn" data-action="select-game">Back</button>
     <button type="button" class="rt-btn rt-btn-def" data-action="start-game">Start</button>`,
  );
}

function overDialog(game, { score, best, reason, newBest }) {
  return dialogHTML(
    "Game over",
    `<p class="rt-gdlg-h">${game.reasons[reason]}</p>
     <p class="rt-gdlg-score"><span>Score ${score}</span><span>Best ${best}</span></p>
     ${newBest ? '<p class="rt-gdlg-new">New high score!</p>' : ""}`,
    `<button type="button" class="rt-btn rt-btn-def" data-action="start-game">Play again</button>
     <button type="button" class="rt-btn" data-action="select-game">Select game</button>`,
  );
}

/* ---- window ---- */

export class GamesWindow {
  #games = [];
  // game is null while the picker shows, round is what game.create() returned
  #game = null;
  #round = null;
  #phase = "";
  #paused = false;

  constructor(machine) {
    this.machine = machine;
    this.window = machine.root.querySelector(".rt-win-games");
    this.title = this.window.querySelector(".rt-title");
    this.newGameButton = this.window.querySelector(".rt-gm-new");
    this.soundButton = this.window.querySelector(".rt-gm-sound");
    this.body = this.window.querySelector(".rt-gbody");
    this.status = this.window.querySelector(".rt-gstatus");

    this.#showSound(readStorage("localStorage", "atulos-sound") !== "0");
    window.addEventListener("atulos-sound", ({ detail }) => this.#onSoundChange(detail.on));
  }

  async load() {
    this.#games = await Promise.all(gameFiles.map((loadGame) => loadGame()));
    this.#drawPicker();
  }

  focus() {
    const startButton = this.body.querySelector(this.#game ? ".rt-btn-def" : ".rt-gplay-btn");
    (startButton ?? this.body.querySelector("canvas")).focus({ preventScroll: true });
  }

  // escape: game to picker, picker to closed
  goBack() {
    if (this.#game) this.showPicker();
    else this.machine.closeGames();
  }

  /* ---- picker ---- */

  showPicker() {
    if (!this.#game) return this.focus();
    const { id } = this.#game;
    this.endGame();
    this.#drawPicker();
    this.body.querySelector(`[data-game="${id}"] .rt-gplay-btn`).focus({ preventScroll: true });
    this.machine.say("Select game.");
  }

  #drawPicker() {
    const count = this.#games.length;
    this.title.textContent = "Games";
    this.newGameButton.hidden = true;
    this.body.innerHTML = pickerHTML(this.#games);
    this.body.querySelectorAll("canvas").forEach((canvas, index) => this.#games[index].drawThumbnail(canvas));
    this.#showStatus([`${count} game${count === 1 ? "" : "s"}`, "Ready"]);
  }

  #showStatus(items) {
    this.status.innerHTML = items.map((item) => `<span>${item}</span>`).join("");
  }

  /* ---- a game ---- */

  play(id) {
    const game = this.#games.find((entry) => entry.id === id);
    this.#game = game;
    this.#phase = "";
    this.title.textContent = `Games - ${game.name}`;
    this.newGameButton.hidden = false;
    this.body.innerHTML = playHTML(game);
    this.#showState({ phase: "ready", score: 0, worms: 0, caught: 0, best: game.best() });
    this.#round = game.create(this.body.querySelector("canvas"), { onState: (state) => this.#showState(state) });
    if (this.#paused) this.#round.pause();
    this.machine.say(`${game.name}. Press Start to play.`);
  }

  start() {
    this.#round.newGame();
  }

  endGame() {
    this.#round?.destroy();
    this.#round = null;
    this.#game = null;
  }

  setPaused(paused) {
    if (paused === this.#paused) return;
    this.#paused = paused;
    if (paused) this.#round?.pause();
    else this.#round?.resume();
  }

  // called by the game on every change
  #showState(state) {
    const { phase, score, worms, caught, best, newBest } = state;
    this.#showStatus([`Score ${score}`, `Worms ${worms}`, `Caught ${caught}`, `Best ${best}`]);
    if (phase === this.#phase) return;
    this.#phase = phase;
    this.#showDialog(state);
    if (phase === "play") this.machine.say(`${this.#game.name}. Score ${score}.`);
    if (phase === "over") this.machine.say(`Game over. Score ${score}.${newBest ? " New high score!" : ""}`);
  }

  // ready and over have a dialog, css hides the empty one while playing
  #showDialog(state) {
    const takeFocus = this.#mayTakeFocus();
    const dialogs = { ready: readyDialog, play: () => "", over: overDialog };
    this.body.querySelector(".rt-game-dlg").innerHTML = dialogs[state.phase](this.#game, state);
    if (takeFocus) this.focus();
  }

  // focus elsewhere on the page stays there
  #mayTakeFocus() {
    const { activeElement } = document;
    return [document.body, this.machine.root].includes(activeElement) || this.window.contains(activeElement);
  }

  /* ---- sound ---- */

  async toggleSound() {
    const { soundEnabled, setSoundEnabled, unlockSound } = await import("../fishing/sounds.js");
    unlockSound();
    setSoundEnabled(!soundEnabled());
  }

  // also fired by the M key and the other computer
  #onSoundChange(on) {
    this.#showSound(on);
    if (this.machine.stage === "games") this.machine.say(on ? "Sound on." : "Sound off.");
  }

  #showSound(on) {
    this.soundButton.setAttribute("aria-pressed", on);
    this.soundButton.innerHTML = `S<u>o</u>und: ${on ? "On" : "Off"}`;
  }
}
