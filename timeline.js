const buttons = [...document.querySelectorAll(".choices button")];
const tracks = [...document.querySelectorAll(".lives section")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

function trace() {
  for (const track of tracks) {
    if (track.hidden) continue;
    const list = track.querySelector("ol");
    const { top, height } = list.getBoundingClientRect();
    const drawn = Math.min(height, Math.max(0, innerHeight * 0.85 - top));
    list.style.setProperty("--progress", reduce.matches ? "100%" : drawn + "px");
  }
}
buttons.forEach((button, i) => button.onclick = () => {
  buttons.forEach(other => other.setAttribute("aria-pressed", String(button === other)));
  tracks.forEach((track, j) => track.hidden = i !== 0 && i !== j + 1);
  trace();
});
document.querySelector(".choices").hidden = false;
window.addEventListener("scroll", trace, { passive: true });
window.addEventListener("resize", trace);
reduce.addEventListener("change", trace);
document.fonts.ready.then(trace);
