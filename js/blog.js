// copy buttons on code blocks

function addCopyButton(box) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "code-copy mono";
  button.textContent = "Copy";
  button.setAttribute("aria-live", "polite");
  box.querySelector(".code-bar").append(button);

  let timer;
  button.addEventListener("click", async () => {
    // restart the outline spin
    button.classList.remove("is-spin");
    void button.offsetWidth;
    button.classList.add("is-spin");
    try {
      await navigator.clipboard.writeText(box.querySelector("pre code").textContent);
      button.textContent = "Copied";
      button.classList.add("is-done");
    } catch {
      button.textContent = "Select and copy";
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = "Copy";
      button.classList.remove("is-done", "is-spin");
    }, 1900);
  });
}

document.querySelectorAll(".code").forEach(addCopyButton);
