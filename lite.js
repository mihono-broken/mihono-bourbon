// Marks weak phones, so the styles can leave out decoration that never stops moving.
// scripts/optimize.mjs copies this into each page's head.
(() => {
  const root = document.documentElement;
  const { deviceMemory = 8, connection = {}, userAgent } = navigator;
  let known;
  try {
    known = sessionStorage.lite;
  } catch {}
  if (known || deviceMemory <= 2 || connection.saveData || /Android [1-8][.;]/.test(userAgent)) {
    root.classList.add("lite");
    return;
  }
  // Some browsers don't say what they run on. Time forty frames once the page has loaded.
  addEventListener("load", () => {
    const gaps = [];
    let last;
    const frame = (now) => {
      if (last) gaps.push(now - last);
      last = now;
      if (gaps.length < 40) return requestAnimationFrame(frame);
      if (gaps.sort((a, b) => a - b)[20] < 25) return;
      root.classList.add("lite");
      try {
        sessionStorage.lite = 1;
      } catch {}
    };
    requestAnimationFrame(frame);
  });
})();
// Pulling past the top of a page shows white, like the header. Past the end it shows the footer's pink.
addEventListener("DOMContentLoaded", () => {
  const footer = document.querySelector("footer");
  if (!footer || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([entry]) => {
    document.documentElement.classList.toggle("at-end", entry.isIntersecting);
  }).observe(footer);
});
