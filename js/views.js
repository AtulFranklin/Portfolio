// view counter, free abacus api
import { readStorage, writeStorage } from "./utils.js";

const API = "https://abacus.jasoncameron.dev";
const COUNTER = "atulfranklin-portfolio/views";
const TIMEOUT = 4000;

// action is "get" or "hit", hit adds one
async function callCounter(action) {
  const response = await fetch(`${API}/${action}/${COUNTER}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) throw new Error(`views ${response.status}`);
  const { value } = await response.json();
  return Number(value);
}

// counts once per visit, never on localhost
async function countView() {
  const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
  if (isLocal || readStorage("sessionStorage", "views-hit")) return callCounter("get");
  const total = await callCounter("hit");
  writeStorage("sessionStorage", "views-hit", "1");
  return total;
}

function showViews(total) {
  const element = document.querySelector("[data-views]");
  element.textContent = `${total.toLocaleString("en-US")} views`;
  element.classList.add("ready");
}

export async function setupViews() {
  try {
    const total = await countView();
    writeStorage("localStorage", "views-total", total);
    showViews(total);
  } catch {
    // api down, show the last number seen on this device
    const last = Number(readStorage("localStorage", "views-total"));
    if (last) showViews(last);
  }
}
