// Every video plays by itself while it is on screen, and loads a little before that.
// They show no player bar: a click, Space, or Enter pauses one, and it stays paused.
// With reduced motion, or when the browser refuses to start one, the bar is there instead.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const near = new IntersectionObserver((entries) => {
    for (const { target: v, isIntersecting } of entries) {
      if (isIntersecting) { v.preload = "auto"; near.unobserve(v); }
    }
  }, { rootMargin: "100% 0px" });
  const seen = new IntersectionObserver((entries) => {
    for (const { target: v, isIntersecting } of entries) {
      if (isIntersecting && !v.dataset.stopped) v.play().catch((e) => { if (e.name === "NotAllowedError") v.controls = true; });
      else if (!isIntersecting && !v.paused) { v.dataset.auto = "1"; v.pause(); }
    }
  }, { threshold: 0.3 });
  for (const v of document.querySelectorAll("video[data-autoplay]")) {
    v.addEventListener("pause", () => { if (v.dataset.auto) delete v.dataset.auto; else if (!v.ended) v.dataset.stopped = "1"; });
    v.addEventListener("play", () => delete v.dataset.stopped);
    v.controls = false;
    v.tabIndex = 0;
    const toggle = () => { if (!v.controls) v.paused ? v.play() : v.pause(); };
    v.addEventListener("click", toggle);
    v.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); } });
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
