// section dots and fade-in on scroll

function setupDots() {
  const dots = document.querySelectorAll(".dots a");
  const markCurrent = (entries) => {
    const current = entries.find((entry) => entry.isIntersecting);
    if (!current) return;
    dots.forEach((dot) => dot.classList.toggle("on", dot.dataset.dot === current.target.id));
  };

  // a section counts as current when it crosses the middle of the screen
  const observer = new IntersectionObserver(markCurrent, { rootMargin: "-45% 0px -50% 0px" });
  dots.forEach((dot) => observer.observe(document.getElementById(dot.dataset.dot)));
}

function setupReveal() {
  const reveal = (entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry) => {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
  };
  const observer = new IntersectionObserver(reveal, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

export function setupScroll() {
  setupDots();
  setupReveal();
}
