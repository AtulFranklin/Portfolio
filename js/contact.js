// contact section: typed headline, copy button, message form
import { prefersReducedMotion, wait } from "./utils.js";

const FORM_API = "https://api.web3forms.com/submit";
const SEND_TIMEOUT = 15000;

/* ---- typed headline ---- */

// shows the words one by one, the cursor follows
async function typeHeadline(heading, cursor) {
  const words = [...heading.querySelectorAll(".tw")];
  await wait(350);
  for (const [index, word] of words.entries()) {
    word.classList.add("on");
    word.after(cursor);
    const next = words[index + 1];
    const lineEnds = next && next.parentNode !== word.parentNode;
    await wait(lineEnds ? 420 : 120);
  }
}

function setupHeadline() {
  const heading = document.getElementById("contact-h");
  const cursor = document.createElement("span");
  cursor.className = "term-cur";
  cursor.setAttribute("aria-hidden", "true");

  if (prefersReducedMotion()) {
    heading.querySelector(".term-line:last-child").append(cursor);
    return;
  }

  heading.classList.add("typed"); // hides the words until they are typed
  heading.querySelector(".term-p").after(cursor);
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      typeHeadline(heading, cursor);
    },
    { rootMargin: "0px 0px -15% 0px" },
  );
  observer.observe(heading);
}

/* ---- copy email ---- */

async function copyEmail(button) {
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = "Copied";
    await wait(1600);
    button.textContent = "Copy";
  } catch {
    button.textContent = "Select and copy";
  }
}

/* ---- message form ---- */

function showStatus(form, text, type = "") {
  const status = form.querySelector(".letter-status");
  status.textContent = text;
  status.classList.toggle("is-error", type === "error");
  status.classList.toggle("is-ok", type === "ok");
}

// field and reason if something is wrong, null if the form can be sent
function findMistake(form, { message, from }) {
  if (message.length < 2) return { field: form.message, text: "Write a few words first." };
  if (from && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(from)) {
    return { field: form.from, text: "That email address does not look right." };
  }
  return null;
}

// no form key, the visitor's own mail app sends it
function openMailApp(email, { message, name, from }) {
  const signature = [name, from].filter(Boolean).join(", ");
  const text = signature ? `${message}\n\n- ${signature}` : message;
  location.href = `mailto:${email}?subject=${encodeURIComponent("Hello Atul")}&body=${encodeURIComponent(text)}`;
}

async function postMessage(key, { message, name, from }) {
  const response = await fetch(FORM_API, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: key,
      subject: "New message from your portfolio" + (name ? ` - ${name}` : ""),
      from_name: name || "Portfolio visitor",
      name: name || "Not given",
      email: from,
      replyto: from,
      message,
      page: location.href,
      botcheck: false,
    }),
    signal: AbortSignal.timeout(SEND_TIMEOUT),
  });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.message);
}

async function sendLetter(form) {
  const letter = {
    message: form.message.value.trim(),
    name: form.elements.name.value.trim(),
    from: form.from.value.trim(),
  };
  const mistake = findMistake(form, letter);
  if (mistake) {
    showStatus(form, mistake.text, "error");
    mistake.field.focus();
    return;
  }
  // hidden checkbox, only bots tick it
  if (form.botcheck.checked) {
    form.reset();
    showStatus(form, "Sent. Thank you, I will read it soon.", "ok");
    return;
  }
  if (!form.dataset.key) {
    showStatus(form, "Opening your mail app...", "ok");
    openMailApp(form.dataset.email, letter);
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  showStatus(form, "Sending...");
  try {
    await postMessage(form.dataset.key, letter);
    form.reset();
    form.classList.add("is-sent");
    setTimeout(() => form.classList.remove("is-sent"), 1600);
    showStatus(form, "Sent. Thank you, I will read it soon.", "ok");
  } catch {
    showStatus(form, "It did not send. Please email me instead, at the address beside this.", "error");
  } finally {
    button.disabled = false;
  }
}

export function setupContact() {
  setupHeadline();
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-copy]");
    if (button) copyEmail(button);
  });
  document.addEventListener("submit", (event) => {
    if (!event.target.matches(".letter-form")) return;
    event.preventDefault();
    sendLetter(event.target);
  });
}
