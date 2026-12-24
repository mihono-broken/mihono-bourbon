const contest = document.querySelector(".stare");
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
  start = performance.now();
  button.setAttribute("aria-disabled", "true");
  result.textContent = "She’s looking at you.";
  tick();
});

function finish(event) {
  if (start === null) return;
  // Cancel native activation, including held Enter and Space on keyup.
  if (event.type === "keydown" && event.target === button && (event.key === "Enter" || event.key === " "))
    event.preventDefault();
  const elapsed = performance.now() - start;
  if (elapsed < 700) return;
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
for (const type of ["pointermove", "pointerdown", "wheel", "scroll", "touchstart", "touchmove"]) {
  window.addEventListener(type, finish, { passive: true });
}
contest.hidden = false;
