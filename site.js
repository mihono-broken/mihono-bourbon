const contest = document.querySelector(".stare");
const portrait = contest.querySelector("img");
const button = contest.querySelector("button");
const clock = contest.querySelector(".clock");
const result = contest.querySelector(".result");
const storageKey = "staring-best";
let start = null;
let frame;
let best = 0;

try {
  const saved = Number(localStorage.getItem(storageKey));
  if (Number.isFinite(saved) && saved > 0) best = saved;
} catch {
  // Keep the best time for this visit when storage is blocked.
}

function tick() {
  clock.textContent = ((performance.now() - start) / 1000).toFixed(1) + " s";
  frame = requestAnimationFrame(tick);
}

// Remember a press that ends a round until its synthetic click arrives.
let ignoreClick = false;
button.addEventListener("pointerdown", () => {
  ignoreClick = start !== null;
});
button.addEventListener("click", (event) => {
  if (start !== null || (ignoreClick && event.detail)) return;
  button.focus({ preventScroll: true });
  // Bring both players into view before the clock starts, even from a partial scroll.
  const stage = contest.querySelector(".wrap");
  const target = stage.offsetHeight <= window.innerHeight ? stage : portrait;
  target.scrollIntoView({ block: "center", behavior: "instant" });
  start = performance.now();
  button.setAttribute("aria-disabled", "true");
  button.textContent = "Playing";
  result.textContent = "She’s looking at you.";
  tick();
});

function finish(event) {
  if (start === null) return;
  // Cancel native activation, including held Enter and Space on keyup.
  if (event.type === "keydown" && event.target === button && (event.key === "Enter" || event.key === " "))
    event.preventDefault();
  const elapsed = performance.now() - start;
  // Allow the initial scroll and incidental movement, but never play offscreen.
  if (elapsed < 700) {
    const face = portrait.getBoundingClientRect();
    if (face.top >= -1 && face.bottom <= window.innerHeight + 1) return;
  }
  cancelAnimationFrame(frame);
  start = null;
  if (elapsed > best) {
    best = elapsed;
    try {
      localStorage.setItem(storageKey, String(best));
    } catch {
      // The in-memory record still applies.
    }
  }
  const seconds = (elapsed / 1000).toFixed(1);
  clock.textContent = seconds + " s";
  result.textContent =
    "You looked away after " + seconds + " seconds. She didn’t. Best: " + (best / 1000).toFixed(1) + " s.";
  button.removeAttribute("aria-disabled");
  button.textContent = "Try again";
}

window.addEventListener("keydown", (event) => {
  if (event.repeat && event.target === button && event.key === "Enter") event.preventDefault();
  finish(event);
});
for (const type of ["pointermove", "pointerdown", "wheel", "scroll", "touchstart", "touchmove", "resize"]) {
  window.addEventListener(type, finish, { passive: true });
}
contest.hidden = false;

// Run the races once, when the chart scrolls into view. Without this they just show their results.
const races = document.querySelector(".run ol");
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  races.className = "wait";
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      races.className = "go";
    },
    { rootMargin: "0px 0px -35% 0px" },
  );
  observer.observe(races);
}

// Change her outfit in the hero.
const hero = document.querySelector(".hero > img");
const outfits = document.querySelector(".outfits");
outfits.addEventListener("click", async (event) => {
  const pick = event.target.closest("button");
  if (!pick || pick.getAttribute("aria-pressed") === "true") return;
  for (const other of outfits.children) other.setAttribute("aria-pressed", String(other === pick));
  const next = new Image();
  next.src = "assets/hero-" + pick.dataset.art + ".webp";
  await next.decode().catch(() => {});
  // A later pick may have finished loading first.
  if (pick.getAttribute("aria-pressed") !== "true") return;
  hero.classList.remove("in");
  hero.src = next.src;
  hero.alt = pick.dataset.alt;
  void hero.offsetWidth;
  hero.classList.add("in");
});
outfits.hidden = false;
