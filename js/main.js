// starts every part of the home page
import { setupBooks } from "./books/books.js";
import { setupContact } from "./contact.js";
import { setupPanels } from "./panels.js";
import { setupRetro } from "./retro/retro.js";
import { setupScroll } from "./scroll.js";
import { finished, wait } from "./utils.js";
import { setupViews } from "./views.js";
import { warmUp } from "./warmup.js";
import { setupWeather } from "./weather.js";

setupScroll();
setupPanels();
setupBooks();
setupRetro();
setupContact();
setupWeather();
setupViews();

/* ---- startup clock in index.html ---- */

const LATEST_SPIN = 3600; // leaves time for the spin before the 5s limit in index.html

// stands still while the browser prepares, a spin would stutter then
const page = document.documentElement;
const loaded = new Promise((resolve) => window.addEventListener("load", resolve));
const ready = Promise.all([warmUp(), loaded, document.fonts.ready]);
await Promise.race([ready, wait(LATEST_SPIN - performance.now())]);
await wait(120); // last frames still being drawn

page.classList.add("spinning");
await finished(document.querySelector(".loader-clock").getAnimations());
page.classList.remove("loading", "spinning");
