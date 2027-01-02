// boot screen texts, setup progress and the zoom rectangles of an opening window
import { books } from "../projects-data.js";

const MEMORY_TEST = "memory test";
const MEMORY = 16384;
const ZOOM_STEPS = 9;
const ZOOM_TRAIL = 3;

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");

const projectFiles = books.flatMap((book) =>
  book.projects.map((project) => `/portfolio/${slug(book.id)}/${slug(project.title)}`),
);

/* ---- boot log ---- */

// [text, delay before it, suffix that follows a moment later]
const coldLines = (docName) => [
  ["ATUL-OS Boot PROM, Rev 2.6", 30],
  ["(c) 2026 Atul Abraham. All rights reserved.", 50],
  ["", 20],
  [MEMORY_TEST, 40],
  ["CPU 0: trader, MS CS at Stevens", 60],
  ["Probing devices", 50],
  ["  sd0  B.TECH   VIT Chennai, 2025 ..", 40, " ok"],
  ["  sd1  MS CS    Stevens, 2028 ......", 40, " spinning up"],
  ["  st0  TAPE     whirlpool_bom.xls ..", 40, " automated"],
  ["", 20],
  ["Booting ATUL-OS 2.6 (hoboken) #1", 70],
  [`fsck /portfolio: clean, ${projectFiles.length} projects`, 60],
  ["mounting /portfolio ...........", 40, " done"],
  ["mounting /resume (read-only) ..", 40, " done"],
  [`loading ${docName} ....`, 40, " done"],
  ["starting window system ...", 60],
];

const warmLines = (docName) => [
  ["ATUL-OS 2.6 (hoboken) warm restart", 40],
  ["memory ........................ ok", 70],
  [`loading ${docName} ...`, 90, " done"],
];

// pause comes from newRun() in machine.js, a cancelled boot stops at the next one
export async function writeBootLog(log, docName, warm, pause) {
  log.replaceChildren();
  for (const [text, delay, suffix] of warm ? warmLines(docName) : coldLines(docName)) {
    await pause(delay);
    if (text === MEMORY_TEST) {
      await testMemory(log, pause);
      continue;
    }
    const line = addLine(log, text);
    if (!suffix) continue;
    await pause(warm ? 80 : 70);
    line.insertAdjacentHTML("beforeend", `<span class="rt-bl-ok">${suffix}</span>`);
  }
  await pause(warm ? 80 : 120);
}

function addLine(log, text) {
  const line = document.createElement("div");
  line.className = "rt-bl";
  // a space keeps the height of empty lines
  line.textContent = text || " ";
  log.append(line);
  return line;
}

// counts up in 8 steps
async function testMemory(log, pause) {
  const line = addLine(log, "");
  const step = MEMORY / 8;
  for (let tested = step; tested < MEMORY; tested += step) {
    line.textContent = `Testing memory ...... ${tested}K`;
    await pause(28);
  }
  line.textContent = `Testing memory ...... ${MEMORY}K  OK`;
}

/* ---- setup ---- */

// [percent, time it stays], uneven like a real installer
const setupSteps = [
  [6, 60],
  [17, 50],
  [29, 60],
  [38, 50],
  [47, 50],
  [58, 50],
  [62, 140],
  [70, 50],
  [83, 50],
  [91, 50],
  [100, 60],
];

export async function runSetup(root, docName, pause) {
  const blocks = root.querySelectorAll(".rt-progress-well i");
  const percentText = root.querySelector(".rt-progress-pct");
  const fileText = root.querySelector(".rt-setup-file span");
  const resume = root.querySelector(".rt-icon-resume").getAttribute("href").split("/").at(-1);
  const files = [...projectFiles, `/resume/${resume}`, `/docs/${docName}`];

  for (const [index, [percent, time]] of setupSteps.entries()) {
    const filled = Math.floor((percent * blocks.length) / 100);
    blocks.forEach((block, number) => block.classList.toggle("on", number < filled));
    percentText.textContent = `${percent}%`;
    fileText.textContent = files[Math.floor((index * files.length) / setupSteps.length)];
    await pause(time);
  }
  await pause(160);
}

/* ---- zoom rectangles ---- */

// outlines grow from the icon to the window, only the last few stay visible
export async function zoomRectangles(desk, icon, target, duration, pause) {
  const origin = desk.getBoundingClientRect();
  const from = icon.querySelector("svg").getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const trail = [];

  for (let step = 1; step <= ZOOM_STEPS; step++) {
    const progress = 1 - (1 - step / ZOOM_STEPS) ** 2;
    const between = (start, end) => start + (end - start) * progress;
    const rectangle = document.createElement("span");
    rectangle.className = "rt-zoom";
    rectangle.style.left = `${between(from.left, to.left) - origin.left}px`;
    rectangle.style.top = `${between(from.top, to.top) - origin.top}px`;
    rectangle.style.width = `${between(from.width, to.width)}px`;
    rectangle.style.height = `${between(from.height, to.height)}px`;
    desk.append(rectangle);
    trail.push(rectangle);
    if (trail.length > ZOOM_TRAIL) trail.shift().remove();
    await pause(step < ZOOM_STEPS ? duration / ZOOM_STEPS : 40);
  }
  trail.forEach((rectangle) => rectangle.remove());
}
