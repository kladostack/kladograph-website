// Every video plays by itself while it is on screen, and loads a little before that.
// One the reader pauses stays paused. With reduced motion, they wait for a click.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const near = new IntersectionObserver((entries) => {
    for (const { target: v, isIntersecting } of entries) {
      if (isIntersecting) { v.preload = "auto"; near.unobserve(v); }
    }
  }, { rootMargin: "100% 0px" });
  const seen = new IntersectionObserver((entries) => {
    for (const { target: v, isIntersecting } of entries) {
      if (isIntersecting && !v.dataset.stopped) v.play().catch(() => {});
      else if (!isIntersecting && !v.paused) { v.dataset.auto = "1"; v.pause(); }
    }
  }, { threshold: 0.3 });
  for (const v of document.querySelectorAll("video[data-autoplay]")) {
    v.addEventListener("pause", () => { if (v.dataset.auto) delete v.dataset.auto; else if (!v.ended) v.dataset.stopped = "1"; });
    v.addEventListener("play", () => delete v.dataset.stopped);
    near.observe(v);
    seen.observe(v);
  }
}

const tabs = [...document.querySelectorAll("[role=tab]")];
function choose(tab, focus) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  }
  if (focus) tab.focus();
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => choose(t));
  t.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) choose(tabs[(i + step + tabs.length) % tabs.length], true);
  });
});

for (const box of document.querySelectorAll(".cmd")) {
  const b = document.createElement("button");
  b.className = "copy"; b.type = "button"; b.textContent = "Copy";
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(box.querySelector("pre").textContent.trim()); b.textContent = "Copied"; }
    catch { b.textContent = "Select and copy"; }
    setTimeout(() => (b.textContent = "Copy"), 1800);
  });
  box.prepend(b);
}
