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
  contest.classList.add("playing");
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
  contest.classList.remove("playing");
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
const lite = document.documentElement.classList.contains("lite");
if (!lite && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
let hero = document.querySelector(".hero .art");
const outfits = document.querySelector(".outfits");
outfits.addEventListener("click", async (event) => {
  const pick = event.target.closest("button");
  if (!pick || pick.getAttribute("aria-pressed") === "true") return;
  for (const other of outfits.children) other.setAttribute("aria-pressed", String(other === pick));
  // Load the next picture in full before showing it.
  const next = hero.parentElement.cloneNode(true);
  const old = "hero-" + hero.dataset.art;
  const art = "hero-" + pick.dataset.art;
  for (const part of next.children)
    for (const name of ["srcset", "src"])
      if (part.hasAttribute(name)) part.setAttribute(name, part.getAttribute(name).split(old).join(art));
  const img = next.lastElementChild;
  img.dataset.art = pick.dataset.art;
  img.alt = pick.dataset.alt;
  next.classList.add("in");
  await img.decode().catch(() => {});
  // A later pick may have finished loading first.
  if (pick.getAttribute("aria-pressed") !== "true") return;
  hero.parentElement.replaceWith(next);
  hero = img;
  play(sun, "pulse");
});
outfits.hidden = false;

const sun = document.querySelector(".sun");

// Toys. Every line she says here is from the English version of the game.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const play = (element, name) => {
  if (calm.matches) return;
  element.classList.remove(name);
  void element.offsetWidth;
  element.classList.add(name);
};
const lines = [
  "Reporting in. RP has been fully restored. Competition possible. I await your orders.",
  "Operation Solo Training complete. Please confirm if the results match the prediction data.",
  "Current condition of my room: adequate. Now assigning mission to my bunny: oversee this area during my absence today.",
  "TP has been fully recovered. Please provide next instructions, Master.",
  "Target acquired. Commencing Operation: Triple Crown.",
];
const line = document.querySelector(".line");
const order = document.querySelector(".order");
const heard = document.querySelector(".heard");
let said = 0;
let typing;
order.addEventListener("click", () => {
  const words = "“" + lines[said++ % lines.length] + "”";
  heard.textContent = words;
  clearInterval(typing);
  if (calm.matches) line.textContent = words;
  else {
    // She answers one character at a time.
    let shown = 0;
    line.classList.add("typing");
    typing = setInterval(() => {
      line.textContent = words.slice(0, ++shown);
      if (shown < words.length) return;
      clearInterval(typing);
      line.classList.remove("typing");
    }, 16);
  }
  play(sun, "pulse");
  if (!calm.matches)
    hero.animate(
      { transform: ["none", "scale(1.03, 0.97)", "scale(0.985, 1.05)", "none"] },
      { duration: 420, easing: "ease-out" },
    );
});

const thunder = document.querySelector(".thunder");
const uniform = document.querySelector(".who .uniform");
thunder.addEventListener("click", () => {
  play(document.querySelector(".flash"), "on");
  play(uniform, "startle");
  thunder.textContent = "Her tail is still there. Again?";
});

const crash = document.querySelector(".crash");
const crashed = document.querySelector(".crashed");
const restart = crashed.querySelector(".restart span");
let restarting;
crash.addEventListener("click", () => {
  let done = calm.matches ? 100 : 0;
  restart.textContent = done;
  crashed.showModal();
  clearInterval(restarting);
  if (done < 100)
    restarting = setInterval(() => {
      // It gets there in uneven jumps, like the real thing.
      if (Math.random() < 0.35) return;
      done = Math.min(100, done + 1 + Math.floor(Math.random() * 14));
      restart.textContent = done;
      if (done === 100) clearInterval(restarting);
    }, 260);
});
crashed.addEventListener("click", () => crashed.close());
crashed.addEventListener("close", () => {
  clearInterval(restarting);
  crash.textContent = "Still no wallpaper. Try again?";
});

for (const poke of document.querySelectorAll(".poke")) {
  const small = poke.querySelector("img");
  const usual = small.getAttribute("src");
  let timer;
  poke.addEventListener("click", () => {
    small.src = usual.replace(".webp", "-happy.webp");
    play(small, "hop");
    clearTimeout(timer);
    timer = setTimeout(() => (small.src = usual), 1400);
  });
}
// SSR cards are foil. Light runs over one when it's clicked, and again when it's left.
let held;
for (const badge of document.querySelectorAll('.cards [src*="rarity-ssr"]')) {
  const card = badge.closest("li");
  const picture = card.querySelector("picture");
  const foil = document.createElement("button");
  foil.type = "button";
  foil.className = "foil";
  foil.setAttribute("aria-label", "Make " + card.lastChild.textContent + " shine");
  picture.replaceWith(foil);
  foil.append(picture);
  const shine = () => play(foil, "shine");
  let keyboard;
  foil.addEventListener("click", shine);
  foil.addEventListener("pointermove", (event) => {
    const box = foil.getBoundingClientRect();
    foil.style.setProperty("--x", ((event.clientX - box.left) / box.width).toFixed(3));
    foil.style.setProperty("--y", ((event.clientY - box.top) / box.height).toFixed(3));
  });
  foil.addEventListener("pointerleave", (event) => event.pointerType !== "touch" && shine());
  foil.addEventListener("focus", () => (keyboard = foil.matches(":focus-visible")));
  foil.addEventListener("blur", () => keyboard && shine());
  // A finger doesn't leave a card until it taps somewhere else.
  foil.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") held = { foil, shine };
  });
}
addEventListener("pointerdown", (event) => {
  if (!held || held.foil.contains(event.target)) return;
  held.shine();
  held = null;
});

for (const toy of [order, thunder]) toy.hidden = false;
crash.hidden = !crashed.showModal;

// Bourbon chases Rice along the bottom. It waits until the page has finished loading.
const chase = document.querySelector(".chase");
function startChase() {
  const [bourbon, rice] = chase.children;
  let room, resting, waiting;
  const measure = () => (room = document.documentElement.clientWidth - 2.3 * bourbon.offsetWidth);
  const run = () => {
    waiting = false;
    const far = Math.min(1, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
    chase.style.transform = "translateX(" + (far * room).toFixed(1) + "px)";
    // Bourbon catches up with her at the end of the page.
    const caught = far > 0.98;
    if (caught !== chase.classList.contains("caught")) {
      chase.classList.toggle("caught", caught);
      const mood = caught ? "-happy" : "";
      bourbon.src = "assets/chibi-racing" + mood + "-s.webp";
      rice.src = "assets/chibi-rice" + mood + "-s.webp";
    }
  };
  const later = () => {
    if (!resting) chase.classList.add("running");
    clearTimeout(resting);
    resting = setTimeout(() => {
      resting = 0;
      chase.classList.remove("running");
    }, 180);
    // A few updates a second are enough. The transition in the styles fills in between.
    if (!waiting) waiting = setTimeout(run, 120);
  };
  chase.hidden = false;
  measure();
  run();
  addEventListener("scroll", later, { passive: true });
  addEventListener("resize", () => {
    measure();
    run();
  });
}
if (!calm.matches) {
  const soon = window.requestIdleCallback || ((start) => setTimeout(start, 200));
  if (document.readyState === "complete") soon(startChase);
  else addEventListener("load", () => soon(startChase));
}

// YouTube loads only once someone asks for the clip. Without JavaScript this is a plain link.
document.querySelector(".clip").addEventListener("click", (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  const video = document.createElement("iframe");
  video.className = "clip";
  video.src = "https://www.youtube-nocookie.com/embed/BizC-QCSIg0?autoplay=1";
  video.title = "Clip from Season 2, episode 7, on YouTube";
  video.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
  video.referrerPolicy = "strict-origin-when-cross-origin";
  event.currentTarget.replaceWith(video);
  video.focus();
});

// Mark the section being read.
const links = [...document.querySelectorAll(".sections a")];
if ("IntersectionObserver" in window) {
  const reading = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const link = links.find((other) => other.hash === "#" + target.id);
        if (isIntersecting) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    },
    { rootMargin: "-45% 0px -54% 0px" },
  );
  for (const link of links) reading.observe(document.querySelector(link.hash));
}
