const buttons = [...document.querySelectorAll(".choices button")];
const tracks = [...document.querySelectorAll(".lives section")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

const lines = new Map();
for (const track of tracks) {
  const line = document.createElement("li");
  line.className = "drawn";
  line.setAttribute("aria-hidden", "true");
  track.querySelector("ol").append(line);
  lines.set(track, line);
}
let waiting = false;
function later() {
  if (waiting) return;
  waiting = true;
  // The transition in the styles fills in between updates.
  setTimeout(() => {
    waiting = false;
    trace();
  }, 120);
}

function trace() {
  for (const track of tracks) {
    if (track.hidden) continue;
    const list = track.querySelector("ol");
    const { top, height } = list.getBoundingClientRect();
    const drawn = Math.min(height, Math.max(0, innerHeight * 0.85 - top));
    lines.get(track).style.transform = "scaleY(" + (reduce.matches ? 1 : drawn / height).toFixed(4) + ")";
  }
}
buttons.forEach((button, i) => button.onclick = () => {
  buttons.forEach(other => other.setAttribute("aria-pressed", String(button === other)));
  tracks.forEach((track, j) => track.hidden = i !== 0 && i !== j + 1);
  trace();
});
document.querySelector(".choices").hidden = false;
window.addEventListener("scroll", later, { passive: true });
window.addEventListener("resize", trace);
reduce.addEventListener("change", trace);
document.fonts.ready.then(trace);
